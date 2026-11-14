
const User = require("../models/User");
const Skill = require("../models/Skill");
const LearningGoal = require("../models/LearningGoal");

const {
  calculateSkillMatch,
} = require("../algorithms/skillMatching");

const PriorityQueue = require("../algorithms/priorityQueue");

const getSkillMatches = async (req, res) => {
  try {
    // 1. Get the logged-in student's skills
    const currentStudentId = req.user._id;

    const currentStudentSkills = await Skill.find({
      student: currentStudentId,
    });

    // 2. Get the logged-in student's learning goals
    const currentStudentGoals = await LearningGoal.find({
      student: currentStudentId,
    });

    // 3. Check whether the student has enough data
    if (
      currentStudentSkills.length === 0 &&
      currentStudentGoals.length === 0
    ) {
      return res.status(200).json({
        message: "Add your skills and learning goals to find compatible students.",
        count: 0,
        matches: [],
      });
    }

    // 4. Prepare the current student's data
    const currentStudent = {
      skills: currentStudentSkills,
      learningGoals: currentStudentGoals,
    };

    // 5. Find other active students
    const otherStudents = await User.find({
      _id: { $ne: currentStudentId },
      role: "student",
      status: "active",
    }).select("_id fullName college profilePicture");

    // 6. Create a Priority Queue
    const matchQueue = new PriorityQueue();

    // 7. Compare the current student with every other student
    for (const student of otherStudents) {
      const studentSkills = await Skill.find({
        student: student._id,
      });

      const studentGoals = await LearningGoal.find({
        student: student._id,
      });

      // Skip students without skills or learning goals
      if (
        studentSkills.length === 0 ||
        studentGoals.length === 0
      ) {
        continue;
      }

      const otherStudent = {
        skills: studentSkills,
        learningGoals: studentGoals,
      };

      // 8. Calculate two-way compatibility
      const result = calculateSkillMatch(
        currentStudent,
        otherStudent
      );

      // 9. Include only meaningful matches
      if (
        result.skillsToLearn.length === 0 &&
        result.skillsToTeach.length === 0
      ) {
        continue;
      }

      // 10. Add match details to Priority Queue
      matchQueue.enqueue({
        student: {
          _id: student._id,
          fullName: student.fullName,
          college: student.college,
          profilePicture: student.profilePicture,
        },
        ...result,
      });
    }

    // 11. Extract matches in descending score order
    const sortedMatches = [];

    while (!matchQueue.isEmpty()) {
      sortedMatches.push(matchQueue.dequeue());
    }

    // 12. Send response
    return res.status(200).json({
      count: sortedMatches.length,
      matches: sortedMatches,
    });
  } catch (error) {
    console.error("Skill matching error:", error);

    return res.status(500).json({
      message: "Failed to find skill matches.",
    });
  }
};

module.exports = { getSkillMatches };
