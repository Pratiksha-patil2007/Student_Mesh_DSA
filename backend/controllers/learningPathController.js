
const LearningGoal = require("../models/LearningGoal");
const LearningTopic = require("../models/LearningTopic");
const StudentLearningPath = require("../models/StudentLearningPath");

const {
  generateLearningPath,
} = require("../algorithms/learningPath");

// Generate or retrieve a learning path
const generateStudentLearningPath = async (req, res) => {
  try {
    const { goalId } = req.params;

    const goal = await LearningGoal.findOne({
      _id: goalId,
      student: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Learning goal not found.",
      });
    }

    const topics = await LearningTopic.find({
      category: goal.category,
      isActive: true,
    }).lean();

    if (topics.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No learning topics available for this category.",
      });
    }

    const graphTopics = topics.map((topic) => ({
      id: topic._id.toString(),
      title: topic.title,
      description: topic.description,
      prerequisites: topic.prerequisites.map(
        (id) => id.toString()
      ),
      estimatedHours: topic.estimatedHours,
      resources: topic.resources,
    }));

    const result = generateLearningPath(graphTopics);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Learning topic dependencies contain a cycle.",
        unresolvedTopics: result.unresolvedTopics,
      });
    }

    let studentPath = await StudentLearningPath.findOne({
      student: req.user._id,
      learningGoal: goal._id,
    });

    if (!studentPath) {
      studentPath = await StudentLearningPath.create({
        student: req.user._id,
        learningGoal: goal._id,
        topics: result.learningPath.map((topic) => ({
          topic: topic.id,
          order: topic.order,
          level: topic.level,
          status: topic.order === 1 ? "Available" : "Locked",
        })),
      });
    }

    await studentPath.populate("topics.topic");

    return res.status(200).json({
      success: true,
      message: "Learning path generated successfully.",
      goal: {
        id: goal._id,
        title: goal.title,
        category: goal.category,
      },
      path: {
        id: studentPath._id,
        overallProgress: studentPath.overallProgress,
        status: studentPath.status,
        totalTopics: studentPath.topics.length,
        topics: studentPath.topics,
      },
      algorithm: {
        name: "Kahn's Topological Sorting",
        totalTopics: result.totalTopics,
        completedTopics: result.completedTopics,
      },
    });
  } catch (error) {
    console.error("Generate Learning Path Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate learning path.",
      error: error.message,
    });
  }
};


// Complete a topic and unlock dependent topics
const completeLearningTopic = async (req, res) => {
  try {
    const { goalId, topicId } = req.params;

    // Step 1: Verify the student's learning goal
    const goal = await LearningGoal.findOne({
      _id: goalId,
      student: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Learning goal not found.",
      });
    }

    // Step 2: Find the student's learning path
    const studentPath = await StudentLearningPath.findOne({
      student: req.user._id,
      learningGoal: goal._id,
    });

    if (!studentPath) {
      return res.status(404).json({
        success: false,
        message: "Generate your learning path first.",
      });
    }

    // Step 3: Find the selected topic in the student's path
    const selectedEntry = studentPath.topics.find(
      (item) => item.topic.toString() === topicId
    );

    if (!selectedEntry) {
      return res.status(404).json({
        success: false,
        message: "Topic not found in your learning path.",
      });
    }

    // Step 4: Check whether the topic is already completed
    if (selectedEntry.status === "Completed") {
      return res.status(200).json({
        success: true,
        message: "This topic is already completed.",
        overallProgress: studentPath.overallProgress,
        status: studentPath.status,
        unlockedTopics: [],
      });
    }

    // Step 5: Fetch the selected topic and its prerequisites
    const selectedTopic = await LearningTopic.findById(topicId);

    if (!selectedTopic || !selectedTopic.isActive) {
      return res.status(404).json({
        success: false,
        message: "Learning topic is unavailable.",
      });
    }

    const completedTopicIds = new Set(
      studentPath.topics
        .filter((item) => item.status === "Completed")
        .map((item) => item.topic.toString())
    );

    const prerequisitesCompleted =
      selectedTopic.prerequisites.every((prerequisiteId) =>
        completedTopicIds.has(prerequisiteId.toString())
      );

    if (!prerequisitesCompleted) {
      return res.status(400).json({
        success: false,
        message: "Complete all prerequisite topics first.",
      });
    }

    // Step 6: Mark selected topic as completed
    selectedEntry.status = "Completed";
    selectedEntry.completedAt = new Date();

    completedTopicIds.add(topicId);

    // Step 7: Fetch all topics belonging to this path
    const pathTopicIds = studentPath.topics.map(
      (item) => item.topic
    );

    const allTopics = await LearningTopic.find({
      _id: { $in: pathTopicIds },
      isActive: true,
    });

    const unlockedTopics = [];

    // Step 8: Unlock topics whose prerequisites are completed
    studentPath.topics.forEach((entry) => {
      if (entry.status !== "Locked") {
        return;
      }

      const topicDetails = allTopics.find(
        (topic) => topic._id.toString() === entry.topic.toString()
      );

      if (!topicDetails) {
        return;
      }

      const canUnlock = topicDetails.prerequisites.every(
        (prerequisiteId) =>
          completedTopicIds.has(prerequisiteId.toString())
      );

      if (canUnlock) {
        entry.status = "Available";
        unlockedTopics.push(topicDetails.title);
      }
    });

    // Step 9: Calculate overall progress
    const completedCount = studentPath.topics.filter(
      (item) => item.status === "Completed"
    ).length;

    const totalTopics = studentPath.topics.length;

    const progress = Math.round(
      (completedCount / totalTopics) * 100
    );

    studentPath.overallProgress = progress;

    studentPath.status =
      progress === 100
        ? "Completed"
        : progress > 0
          ? "In Progress"
          : "Not Started";

    // Step 10: Update the original learning goal
    goal.progress = progress;
    goal.status = studentPath.status;
    
    await studentPath.save();
    await goal.save();

    return res.status(200).json({
      success: true,
      message: "Topic completed successfully.",
      completedTopic: selectedTopic.title,
      unlockedTopics,
      progress: {
        completedTopics: completedCount,
        totalTopics,
        overallProgress: progress,
        status: studentPath.status,
      },
    });
  } catch (error) {
    console.error("Complete Learning Topic Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to complete learning topic.",
      error: error.message,
    });
  }
};

const getLearningTopicDetails = async (req, res) => {
  try {
    const { goalId, topicId } = req.params;

    // Verify that the goal belongs to the logged-in student
    const goal = await LearningGoal.findOne({
      _id: goalId,
      student: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Learning goal not found.",
      });
    }

    // Find the student's learning path
    const studentPath = await StudentLearningPath.findOne({
      student: req.user._id,
      learningGoal: goal._id,
    });

    if (!studentPath) {
      return res.status(404).json({
        success: false,
        message: "Generate your learning path first.",
      });
    }

    // Check that this topic belongs to the student's path
    const pathEntry = studentPath.topics.find(
      (item) => item.topic.toString() === topicId
    );

    if (!pathEntry) {
      return res.status(404).json({
        success: false,
        message: "Topic not found in your learning path.",
      });
    }

    // Don't expose learning material for locked topics
    if (pathEntry.status === "Locked") {
      return res.status(403).json({
        success: false,
        message: "Complete the prerequisite topics first.",
      });
    }

    // Fetch topic details and resources
    const topic = await LearningTopic.findOne({
      _id: topicId,
      isActive: true,
    }).lean();

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: "Learning topic is unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      topic: {
        _id: topic._id,
        title: topic.title,
        category: topic.category,
        description: topic.description,
        estimatedHours: topic.estimatedHours,
        resources: topic.resources || [],
        status: pathEntry.status,
        completedAt: pathEntry.completedAt,
      },
    });
  } catch (error) {
    console.error("Get Learning Topic Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load learning topic details.",
    });
  }
};

module.exports = {
  generateStudentLearningPath,
  completeLearningTopic,
  getLearningTopicDetails,  
};
