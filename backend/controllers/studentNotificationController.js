
const Skill = require("../models/Skill");
const LearningGoal = require("../models/LearningGoal");
const Connection = require("../models/Connection");

// GET LOGGED-IN STUDENT NOTIFICATIONS
const getStudentNotifications = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can access these notifications.",
      });
    }

    const studentId = req.user._id;

    const [skills, goals, connections] = await Promise.all([
      Skill.find({ student: studentId }).sort({ createdAt: -1 }),

      LearningGoal.find({ student: studentId }).sort({
        updatedAt: -1,
      }),

      Connection.find({
        $or: [
          { requester: studentId },
          { recipient: studentId },
        ],
      })
        .populate("requester", "fullName")
        .populate("recipient", "fullName")
        .sort({ createdAt: -1 }),
    ]);

    const activities = [];

    // Student's skill activities
    skills.forEach((skill) => {
      activities.push({
        type: "skill",
        title: "Skill Added",
        description: `You added ${skill.skillName}`,
        date: skill.createdAt,
      });
    });

    // Student's learning goal activities
    goals.forEach((goal) => {
      activities.push({
        type: "learning_goal",
        title: "Learning Goal Created",
        description: `You created the goal: ${goal.title}`,
        date: goal.createdAt,
      });

      if (
        goal.updatedAt &&
        goal.createdAt &&
        goal.updatedAt.getTime() > goal.createdAt.getTime() + 1000
      ) {
        activities.push({
          type: "goal_updated",
          title: "Learning Goal Updated",
          description: `You updated the goal: ${goal.title}`,
          date: goal.updatedAt,
        });
      }
    });

    // Relevant connection activities
    connections.forEach((connection) => {
      if (!connection.requester || !connection.recipient) return;

      const isRecipient =
        connection.recipient._id.toString() === studentId.toString();

      if (connection.status === "pending" && isRecipient) {
        activities.push({
          type: "connection_request",
          title: "New Connection Request",
          description: `${connection.requester.fullName} sent you a connection request`,
          date: connection.createdAt,
        });
      }

      if (connection.status === "accepted" && connection.acceptedAt) {
        activities.push({
          type: "connection_accepted",
          title: "Connection Accepted",
          description: isRecipient
            ? `You accepted a connection request from ${connection.requester.fullName}`
            : `${connection.recipient.fullName} accepted your connection request`,
          date: connection.acceptedAt,
        });
      }
    });

    activities.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    const notifications = activities.slice(0, 100).map((item, index) => ({
      ...item,
      id: `${item.type}-${new Date(item.date).getTime()}-${index}`,
      createdAt: item.date,
    }));

    res.status(200).json({
      totalNotifications: notifications.length,
      activities: notifications,
    });
  } catch (error) {
    console.error("Student notifications error:", error);

    res.status(500).json({
      message: "Failed to fetch student notifications.",
    });
  }
};

module.exports = { getStudentNotifications };
