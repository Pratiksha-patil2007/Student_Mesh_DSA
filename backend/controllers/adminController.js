
const User = require("../models/User");
const LearningGoal = require("../models/LearningGoal");
const StudentGraph = require("../algorithms/studentGraph");
const Connection = require("../models/Connection");
console.log("StudentGraph imported:", typeof StudentGraph);
// GET ALL STUDENTS
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get students error:", error);

    res.status(500).json({
      message: "Failed to fetch students.",
    });
  }
};

// GET SINGLE STUDENT
 
 const getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: "student",
    }).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    // Fetch skills from Skill collection
    const skills = await Skill.find({
      student: student._id,
    }).select("skillName category proficiency");

    // Fetch learning goals from LearningGoal collection
    const learningGoals = await LearningGoal.find({
      student: student._id,
    }).select("title description category targetDate progress status");

    res.status(200).json({
      student: {
        ...student.toObject(),
        knownSkills: skills.map((skill) => skill.skillName),
        learningGoals: learningGoals.map((goal) => goal.title),
      },
    });
  } catch (error) {
    console.error("Get student error:", error);

    res.status(500).json({
      message: "Failed to fetch student details.",
    });
  }
};


// BLOCK / UNBLOCK STUDENT
const updateStudentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({
        message: "Invalid student status.",
      });
    }

    const student = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "student",
      },
      { status },
      { new: true, runValidators: true }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    res.status(200).json({
      message: `Student ${status === "blocked" ? "blocked" : "unblocked"} successfully.`,
      student,
    });
  } catch (error) {
    console.error("Update student status error:", error);

    res.status(500).json({
      message: "Failed to update student status.",
    });
  }
};

// DELETE STUDENT
const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOneAndDelete({
      _id: req.params.id,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    res.status(200).json({
      message: "Student deleted successfully.",
    });
  } catch (error) {
    console.error("Delete student error:", error);

    res.status(500).json({
      message: "Failed to delete student.",
    });
  }
};

const Skill = require("../models/Skill");

// GET ALL STUDENT SKILLS (ADMIN)
const getAllSkills = async (req, res) => {
  try {
    const skills = await Skill.find()
      .populate("student", "fullName email college")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: skills.length,
      skills,
    });
  } catch (error) {
    console.error("Get all skills error:", error);
    res.status(500).json({
      message: "Failed to fetch skills.",
    });
  }
};

// DELETE ANY STUDENT SKILL (ADMIN)
const adminDeleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found.",
      });
    }

    res.status(200).json({
      message: "Skill deleted successfully.",
    });
  } catch (error) {
    console.error("Admin delete skill error:", error);
    res.status(500).json({
      message: "Failed to delete skill.",
    });
  }
};

// ADMIN: GET ALL CONNECTIONS
const getAllConnections = async (req, res) => {
  try {
    const connections = await Connection.find()
      .populate("requester", "fullName email college")
      .populate("recipient", "fullName email college")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: connections.length,
      connections,
    });
  } catch (error) {
    console.error("Get all connections error:", error);

    return res.status(500).json({
      message: "Failed to fetch connections.",
    });
  }
};

// ADMIN: DELETE CONNECTION
const adminDeleteConnection = async (req, res) => {
  try {
    const connection = await Connection.findByIdAndDelete(
      req.params.id
    );

    if (!connection) {
      return res.status(404).json({
        message: "Connection not found.",
      });
    }

    return res.status(200).json({
      message: "Connection removed successfully.",
    });
  } catch (error) {
    console.error("Admin delete connection error:", error);

    return res.status(500).json({
      message: "Failed to remove connection.",
    });
  }
};

// ==========================================
// ADMIN: GET ALL CONNECTIONS
// ==========================================

 
const getConnectionGraph = async (req, res) => {
  try {
    // 1. Fetch active students
    const activeStudents = await User.find({
      role: "student",
      status: "active",
    }).select("_id fullName email role status");

    // 2. Fetch accepted connections
    const connections = await Connection.find({
      status: "accepted",
    }).lean();

    // 3. Collect all user IDs from accepted connections
    const connectionUserIds = new Set();

    connections.forEach((connection) => {
      if (connection.requester) {
        connectionUserIds.add(String(connection.requester));
      }

      if (connection.recipient) {
        connectionUserIds.add(String(connection.recipient));
      }
    });

    // 4. Find users referenced by connections
    const existingIds = new Set(
      activeStudents.map((student) => student._id.toString())
    );

    const missingIds = [...connectionUserIds].filter(
      (id) => !existingIds.has(id)
    );

    const additionalStudents = missingIds.length
      ? await User.find({
          _id: { $in: missingIds },
          role: "student",
        }).select("_id fullName email role status")
      : [];

    // 5. Combine active and referenced student accounts
    const students = [
      ...activeStudents,
      ...additionalStudents,
    ];

    // 6. Initialize adjacency list
    const graph = {};
    const studentMap = {};

    students.forEach((student) => {
      const id = student._id.toString();

      graph[id] = [];

      studentMap[id] = {
        _id: id,
        fullName: student.fullName,
        email: student.email,
      };
    });

    // 7. Build graph edges
    let validConnections = 0;
    let skippedConnections = 0;

    connections.forEach((connection) => {
      const requester = String(connection.requester);
      const recipient = String(connection.recipient);

      if (!graph[requester] || !graph[recipient]) {
        skippedConnections++;
        return;
      }

      if (!graph[requester].includes(recipient)) {
        graph[requester].push(recipient);
        graph[recipient].push(requester);
        validConnections++;
      }
    });

    // 8. Calculate degree and neighbors
    const studentNetwork = students.map((student) => {
      const id = student._id.toString();

      return {
        ...studentMap[id],
        connections: graph[id].length,
        neighbors: graph[id],
      };
    });

    // 9. BFS
    const bfs = (startNode) => {
      if (!graph[startNode]) return [];

      const visited = new Set([startNode]);
      const queue = [startNode];
      const result = [];
      let front = 0;

      while (front < queue.length) {
        const current = queue[front++];
        result.push(current);

        graph[current].forEach((neighbor) => {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        });
      }

      return result;
    };

    // 10. DFS
    const dfs = (startNode) => {
      if (!graph[startNode]) return [];

      const visited = new Set();
      const stack = [startNode];
      const result = [];

      while (stack.length > 0) {
        const current = stack.pop();

        if (visited.has(current)) continue;

        visited.add(current);
        result.push(current);

        [...graph[current]].reverse().forEach((neighbor) => {
          if (!visited.has(neighbor)) {
            stack.push(neighbor);
          }
        });
      }

      return result;
    };

    // 11. Connected components
    const visited = new Set();
    const components = [];

    Object.keys(graph).forEach((node) => {
      if (visited.has(node)) return;

      const component = bfs(node);

      component.forEach((id) => visited.add(id));
      components.push(component);
    });

    // 12. Most connected students
    const maxDegree = Math.max(
      0,
      ...studentNetwork.map((student) => student.connections)
    );

    const mostConnectedStudents = studentNetwork.filter(
      (student) =>
        maxDegree > 0 && student.connections === maxDegree
    );

    // 13. Starting node
    const startNode = req.query.startNode || null;

    if (startNode && !graph[startNode]) {
      return res.status(400).json({
        message: "Invalid starting student ID",
      });
    }

    // 14. Debug logs
    console.log("\n========== FINAL GRAPH DEBUG ==========");
    console.log("Active students:", activeStudents.length);
    console.log("Additional referenced students:", additionalStudents.length);
    console.log("Total graph students:", students.length);
    console.log("Accepted connections:", connections.length);
    console.log("Valid edges:", validConnections);
    console.log("Skipped edges:", skippedConnections);
    console.log("Adjacency list:", graph);

    console.log(
      "Student degrees:",
      studentNetwork.map((student) => ({
        name: student.fullName,
        degree: student.connections,
      }))
    );

    console.log("=======================================\n");

    // 15. Send response
    return res.status(200).json({
      totalStudents: students.length,
      totalConnections: validConnections,
      totalComponents: components.length,

      studentNetwork,
      components,
      mostConnectedStudents,
      graph,
      startNode,

      traversals: {
        bfs: startNode
          ? bfs(startNode).map((id) => studentMap[id])
          : [],

        dfs: startNode
          ? dfs(startNode).map((id) => studentMap[id])
          : [],
      },

      algorithms: {
        graphRepresentation: "Adjacency List",
        bfs: "Breadth First Search",
        dfs: "Depth First Search",
        degree: "Number of connections of a vertex",
        connectedComponents: "BFS-based component detection",
      },
    });

  } catch (error) {
    console.error("Connection graph error:", error);

    return res.status(500).json({
      message: "Failed to generate connection graph",
      error: error.message,
    });
  }
};


 
// ==========================================
// ADMIN: ACTIVITY MONITORING
// ==========================================

const getActivityMonitoring = async (req, res) => {
  try {
    const [students, skills, learningGoals, connections] =
      await Promise.all([
        User.find({ role: "student" })
          .select("fullName email createdAt")
          .sort({ createdAt: -1 })
          .limit(50),

        Skill.find()
          .populate("student", "fullName email")
          .sort({ createdAt: -1 })
          .limit(50),

        LearningGoal.find()
          .populate("student", "fullName email")
          .sort({ updatedAt: -1 })
          .limit(50),

        Connection.find()
          .populate("requester", "fullName email")
          .populate("recipient", "fullName email")
          .sort({ createdAt: -1 })
          .limit(50),
      ]);

    const activities = [];

    // 1. Student registrations
    students.forEach((student) => {
      activities.push({
        type: "registration",
        title: "New Student Registration",
        description: `${student.fullName} registered on StudentMesh`,
        student: student.fullName,
        email: student.email,
        date: student.createdAt,
      });
    });

    // 2. Skill additions
    skills.forEach((skill) => {
      if (!skill.student) return;

      activities.push({
        type: "skill",
        title: "New Skill Added",
        description: `${skill.student.fullName} added ${skill.skillName}`,
        student: skill.student.fullName,
        email: skill.student.email,
        date: skill.createdAt,
      });
    });

    // 3. Learning goal creation and updates
    learningGoals.forEach((goal) => {
      if (!goal.student) return;

      activities.push({
        type: "learning_goal",
        title: "Learning Goal Created",
        description: `${goal.student.fullName} created the goal: ${goal.title}`,
        student: goal.student.fullName,
        email: goal.student.email,
        date: goal.createdAt,
      });

      // Add update activity only when updatedAt is later than createdAt
      if (
        goal.updatedAt &&
        goal.createdAt &&
        goal.updatedAt.getTime() > goal.createdAt.getTime() + 1000
      ) {
        activities.push({
          type: "goal_updated",
          title: "Learning Goal Updated",
          description: `${goal.student.fullName} updated the goal: ${goal.title}`,
          student: goal.student.fullName,
          email: goal.student.email,
          date: goal.updatedAt,
        });
      }
    });

    // 4. Connection requests and accepted connections
    connections.forEach((connection) => {
      if (!connection.requester || !connection.recipient) return;

      activities.push({
        type: "connection_request",
        title: "Connection Request Sent",
        description: `${connection.requester.fullName} sent a connection request to ${connection.recipient.fullName}`,
        student: connection.requester.fullName,
        email: connection.requester.email,
        date: connection.createdAt,
      });

      if (connection.status === "accepted" && connection.acceptedAt) {
        activities.push({
          type: "connection_accepted",
          title: "Connection Accepted",
          description: `${connection.recipient.fullName} accepted a connection request from ${connection.requester.fullName}`,
          student: connection.recipient.fullName,
          email: connection.recipient.email,
          date: connection.acceptedAt,
        });
      }
    });

    // 5. Sort all activities by latest date
    activities.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    res.status(200).json({
      totalActivities: activities.length,
      activities: activities.slice(0, 100),
    });
  } catch (error) {
    console.error("Activity monitoring error:", error);

    res.status(500).json({
      message: "Failed to fetch activity monitoring data.",
    });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  updateStudentStatus,
  deleteStudent,
  getAllSkills,
  adminDeleteSkill,
    getAllConnections,  
    adminDeleteConnection,  
getConnectionGraph,
    getActivityMonitoring,  
};

