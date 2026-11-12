const User = require("../models/User");
const Skill = require("../models/Skill");
const LearningGoal = require("../models/LearningGoal");
const {
  calculateMatchScore,
} = require("../algorithms/mentorMatching");
const PriorityQueue = require("../algorithms/priorityQueue");

const getRecommendedMentors = async (req, res) => {
  try {
    // 1. Get logged-in student's learning goals
    const studentGoals = await LearningGoal.find({
      student: req.user._id,
    });

    if (studentGoals.length === 0) {
      return res.status(200).json({
        message: "Add learning goals to find suitable mentors.",
        count: 0,
        mentors: [],
      });
    }

    // 2. Get all other active students
    const students = await User.find({
      _id: { $ne: req.user._id },
      role: "student",
      status: "active",
    }).select("-password");

    // 3. Find mentors for each student
    const mentorResults = [];

    for (const student of students) {
      // Get this student's known skills
      const mentorSkills = await Skill.find({
        student: student._id,
      });

      // 4. Calculate matching score using our DSA algorithm
      const matchResult = calculateMatchScore(
        mentorSkills,
        studentGoals
      );

      // Only recommend students having at least one matching skill
      if (matchResult.matchedSkills.length > 0) {
        mentorResults.push({
          _id: student._id,
          fullName: student.fullName,
          college: student.college,
          profilePicture: student.profilePicture,
          matchedSkills: matchResult.matchedSkills,
          matchScore: matchResult.score,
        });
      }
    }

    // 5. Sort mentors by highest matching score
    // Step 5: Rank mentors using Max Heap Priority Queue
const mentorQueue = new PriorityQueue();

// Insert all recommended mentors
mentorResults.forEach((mentor) => {
  mentorQueue.enqueue(mentor);
});

// Extract mentors from highest to lowest score
const sortedMentors = [];

while (!mentorQueue.isEmpty()) {
  sortedMentors.push(mentorQueue.dequeue());
}

    return res.status(200).json({
  count: sortedMentors.length,
  mentors: sortedMentors,
});

  } catch (error) {
    console.error("Mentor discovery error:", error);

    return res.status(500).json({
      message: "Unable to find mentors.",
    });
  }
};

module.exports = { getRecommendedMentors };
