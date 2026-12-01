
const LearningGoal = require("../models/LearningGoal");
const Skill = require("../models/Skill");
const LearningProgress = require("../models/LearningProgress");
const LearningPathTopic = require("../models/LearningPathTopic");

const getMyProgress = async (req, res) => {
  try {
    const studentId = req.user._id;

    // Fetch goals, skills and assigned learning-path progress
    const [goals, skills, learningProgress] = await Promise.all([
      LearningGoal.find({ student: studentId }),
      Skill.find({ student: studentId }),
      LearningProgress.find({ learner: studentId })
        .populate("learningPath")
        .sort({ lastAccessedAt: -1, updatedAt: -1 }),
    ]);

    // Goal statistics
    const totalGoals = goals.length;
    const completedGoals = goals.filter(
      (goal) => goal.status === "Completed"
    ).length;
    const inProgressGoals = goals.filter(
      (goal) => goal.status === "In Progress"
    ).length;
    const notStartedGoals = goals.filter(
      (goal) => goal.status === "Not Started"
    ).length;

    const averageGoalProgress =
      totalGoals > 0
        ? Math.round(
            goals.reduce((sum, goal) => sum + goal.progress, 0) /
              totalGoals
          )
        : 0;

    // Skill statistics
    const skillStats = {
      total: skills.length,
      beginner: skills.filter(
        (skill) => skill.proficiency === "Beginner"
      ).length,
      intermediate: skills.filter(
        (skill) => skill.proficiency === "Intermediate"
      ).length,
      advanced: skills.filter(
        (skill) => skill.proficiency === "Advanced"
      ).length,
    };

    // Learning path statistics
    const paths = await Promise.all(
      learningProgress
        .filter((item) => item.learningPath)
        .map(async (item) => {
          const totalTopics = await LearningPathTopic.countDocuments({
            learningPath: item.learningPath._id,
          });

          return {
            _id: item.learningPath._id,
            title: item.learningPath.title,
            description: item.learningPath.description || "",
            completedTopics: item.completedTopics.length,
            totalTopics,
            percentage: item.percentage || 0,
            lastAccessedAt: item.lastAccessedAt,
          };
        })
    );

    const totalPaths = paths.length;
    const completedPaths = paths.filter(
      (path) => path.totalTopics > 0 && path.percentage === 100
    ).length;
    const totalTopics = paths.reduce(
      (sum, path) => sum + path.totalTopics,
      0
    );
    const completedTopics = paths.reduce(
      (sum, path) => sum + path.completedTopics,
      0
    );

    const averagePathProgress =
      totalPaths > 0
        ? Math.round(
            paths.reduce((sum, path) => sum + path.percentage, 0) /
              totalPaths
          )
        : 0;

    // Overall learning progress uses goals and assigned paths only.
    const overallProgress =
      totalGoals + totalPaths > 0
        ? Math.round(
            (goals.reduce((sum, goal) => sum + goal.progress, 0) +
              paths.reduce((sum, path) => sum + path.percentage, 0)) /
              (totalGoals + totalPaths)
          )
        : 0;

    res.status(200).json({
      success: true,
      overview: {
        overallProgress,
        totalGoals,
        completedGoals,
        inProgressGoals,
        notStartedGoals,
        averageGoalProgress,
        totalPaths,
        completedPaths,
        totalTopics,
        completedTopics,
        averagePathProgress,
      },
      skillStats,
      paths,
      recentActivity: paths
        .filter((path) => path.lastAccessedAt)
        .slice(0, 5),
    });
  } catch (error) {
    console.error("Get progress error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch learning progress.",
    });
  }
};

module.exports = { getMyProgress };
