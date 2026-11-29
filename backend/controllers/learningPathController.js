
const mongoose = require("mongoose");

const LearningPath = require("../models/LearningPath");
const LearningPathTopic = require("../models/LearningPathTopic");
const LearningProgress = require("../models/LearningProgress");
const Connection = require("../models/Connection");
const User = require("../models/User");

const { generateLearningPath } = require("../algorithms/learningPath");

// Check whether the logged-in student is the creator
const isCreator = (path, userId) =>
  path.creator.toString() === userId.toString();

// Check whether the logged-in student is the assigned learner
const isLearner = (path, userId) =>
  path.learner.toString() === userId.toString();

// Check whether the learner has started completing topics
const hasLearnerStarted = (progress) =>
  progress && progress.completedTopics.length > 0;

// Validate the prerequisite graph
const validateTopicGraph = (topics) => {
  return generateLearningPath(
    topics.map((topic) => ({
      id: topic._id.toString(),
      title: topic.title,
      prerequisites: topic.prerequisites.map((id) =>
        id.toString()
      ),
    }))
  );
};

// ==========================================
// 1. CREATE AND ASSIGN LEARNING PATH
// ==========================================

const createLearningPath = async (req, res) => {
  try {
    const { learnerId, title, subject, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(400).json({
        message: "Invalid learner ID.",
      });
    }

    if (req.user._id.toString() === learnerId.toString()) {
      return res.status(400).json({
        message: "You cannot assign a learning path to yourself.",
      });
    }

    if (!title?.trim() || !subject?.trim()) {
      return res.status(400).json({
        message: "Title and subject are required.",
      });
    }

    const learner = await User.findOne({
      _id: learnerId,
      role: "student",
      status: "active",
    });

    if (!learner) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    // Only accepted connections can receive learning paths
    const acceptedConnection = await Connection.findOne({
      status: "accepted",
      $or: [
        {
          requester: req.user._id,
          recipient: learnerId,
        },
        {
          requester: learnerId,
          recipient: req.user._id,
        },
      ],
    });

    if (!acceptedConnection) {
      return res.status(403).json({
        message: "You can assign paths only to accepted connections.",
      });
    }

    const learningPath = await LearningPath.create({
      creator: req.user._id,
      learner: learnerId,
      title: title.trim(),
      subject: subject.trim(),
      description: description?.trim() || "",
    });

    await LearningProgress.create({
      learningPath: learningPath._id,
      learner: learnerId,
    });

    return res.status(201).json({
      message: "Learning path created and assigned successfully.",
      learningPath,
    });
  } catch (error) {
    console.error("Create learning path error:", error);

    return res.status(500).json({
      message: "Failed to create learning path.",
    });
  }
};

// ==========================================
// 2. GET PATHS CREATED BY LOGGED-IN STUDENT
// ==========================================

const getCreatedPaths = async (req, res) => {
  try {
    const paths = await LearningPath.find({
      creator: req.user._id,
    })
      .populate("learner", "fullName email profilePicture college")
      .sort({ createdAt: -1 });

    const result = await Promise.all(
      paths.map(async (path) => {
        const progress = await LearningProgress.findOne({
          learningPath: path._id,
        });

        const totalTopics = await LearningPathTopic.countDocuments({
          learningPath: path._id,
        });

        return {
          ...path.toObject(),
          progress: progress?.percentage || 0,
          completedTopics: progress?.completedTopics.length || 0,
          totalTopics,
        };
      })
    );

    return res.status(200).json({
      count: result.length,
      learningPaths: result,
    });
  } catch (error) {
    console.error("Get created paths error:", error);

    return res.status(500).json({
      message: "Failed to fetch created learning paths.",
    });
  }
};

// ==========================================
// 3. GET PATHS ASSIGNED TO LOGGED-IN STUDENT
// ==========================================

const getAssignedPaths = async (req, res) => {
  try {
    const paths = await LearningPath.find({
      learner: req.user._id,
    })
      .populate("creator", "fullName email profilePicture college")
      .sort({ createdAt: -1 });

    const result = await Promise.all(
      paths.map(async (path) => {
        const progress = await LearningProgress.findOne({
          learningPath: path._id,
          learner: req.user._id,
        });

        const totalTopics = await LearningPathTopic.countDocuments({
          learningPath: path._id,
        });

        return {
          ...path.toObject(),
          progress: progress?.percentage || 0,
          completedTopics: progress?.completedTopics.length || 0,
          totalTopics,
        };
      })
    );

    return res.status(200).json({
      count: result.length,
      learningPaths: result,
    });
  } catch (error) {
    console.error("Get assigned paths error:", error);

    return res.status(500).json({
      message: "Failed to fetch assigned learning paths.",
    });
  }
};

// ==========================================
// 4. GET ONE PATH WITH ITS TOPICS
// ==========================================

const getLearningPathDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid learning path ID.",
      });
    }

    const path = await LearningPath.findById(id)
      .populate("creator", "fullName email profilePicture")
      .populate("learner", "fullName email profilePicture");

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    const userId = req.user._id.toString();

    if (
      path.creator._id.toString() !== userId &&
      path.learner._id.toString() !== userId
    ) {
      return res.status(403).json({
        message: "You are not authorized to view this path.",
      });
    }

    const topics = await LearningPathTopic.find({
      learningPath: id,
    }).sort({ order: 1 });

    const progress = await LearningProgress.findOne({
      learningPath: id,
    });

    const completedIds = new Set(
      (progress?.completedTopics || []).map((topicId) =>
        topicId.toString()
      )
    );

    const learnerView = path.learner._id.toString() === userId;

    const topicDetails = topics.map((topic) => {
      const prerequisitesCompleted = topic.prerequisites.every(
        (prerequisiteId) =>
          completedIds.has(prerequisiteId.toString())
      );

      return {
        ...topic.toObject(),
        isCompleted: completedIds.has(topic._id.toString()),
        isUnlocked: !learnerView || prerequisitesCompleted,
      };
    });

    return res.status(200).json({
      learningPath: path,
      topics: topicDetails,
          progress: {
        percentage: progress?.percentage || 0,
        completedTopics: progress?.completedTopics || [],
        totalTopics: topics.length,
      },
    });
  } catch (error) {
    console.error("Get learning path details error:", error);

    return res.status(500).json({
      message: "Failed to fetch learning path details.",
    });
  }
};

// ==========================================
// 5. ADD TOPIC TO A LEARNING PATH
// ==========================================

const addTopic = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, prerequisites, resources } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid learning path ID.",
      });
    }

    if (!title?.trim()) {
      return res.status(400).json({
        message: "Topic title is required.",
      });
    }

    const path = await LearningPath.findById(id);

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    if (!isCreator(path, req.user._id)) {
      return res.status(403).json({
        message: "Only the creator can add topics.",
      });
    }

    const progress = await LearningProgress.findOne({
      learningPath: id,
    });

    if (hasLearnerStarted(progress)) {
      return res.status(403).json({
        message: "Topics cannot be added after the learner starts.",
      });
    }

    const existingTopics = await LearningPathTopic.find({
      learningPath: id,
    });

    const validIds = new Set(
      existingTopics.map((topic) => topic._id.toString())
    );

    const prerequisiteIds = prerequisites || [];

    for (const prerequisiteId of prerequisiteIds) {
      if (
        !mongoose.Types.ObjectId.isValid(prerequisiteId) ||
        !validIds.has(prerequisiteId.toString())
      ) {
        return res.status(400).json({
          message: "A prerequisite topic does not belong to this path.",
        });
      }
    }

    const nextOrder =
      existingTopics.length > 0
        ? Math.max(...existingTopics.map((topic) => topic.order)) + 1
        : 1;

    const topic = await LearningPathTopic.create({
      learningPath: id,
      title: title.trim(),
      description: description?.trim() || "",
      order: nextOrder,
      prerequisites: prerequisiteIds,
      resources: resources || [],
    });

    // Validate the complete graph and remove the topic if invalid
    try {
      validateTopicGraph([...existingTopics, topic]);
    } catch (graphError) {
      await topic.deleteOne();

      return res.status(400).json({
        message: graphError.message,
      });
    }

    return res.status(201).json({
      message: "Topic added successfully.",
      topic,
    });
  } catch (error) {
    console.error("Add topic error:", error);

    return res.status(500).json({
      message: "Failed to add topic.",
    });
  }
};

// ==========================================
// 6. UPDATE PATH TITLE AND DESCRIPTION
// ==========================================

const updateLearningPath = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subject, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid learning path ID.",
      });
    }

    const path = await LearningPath.findById(id);

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    if (!isCreator(path, req.user._id)) {
      return res.status(403).json({
        message: "Only the creator can edit this path.",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          message: "Title cannot be empty.",
        });
      }
      path.title = title.trim();
    }

    if (subject !== undefined) {
      if (!subject.trim()) {
        return res.status(400).json({
          message: "Subject cannot be empty.",
        });
      }
      path.subject = subject.trim();
    }

    if (description !== undefined) {
      path.description = description.trim();
    }

    await path.save();

    return res.status(200).json({
      message: "Learning path updated successfully.",
      learningPath: path,
    });
  } catch (error) {
    console.error("Update learning path error:", error);

    return res.status(500).json({
      message: "Failed to update learning path.",
    });
  }
};

// ==========================================
// 7. UPDATE TOPIC
// ==========================================

const updateTopic = async (req, res) => {
  try {
    const { id, topicId } = req.params;
    const { title, description, prerequisites, resources } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(topicId)
    ) {
      return res.status(400).json({
        message: "Invalid path or topic ID.",
      });
    }

    const path = await LearningPath.findById(id);

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    if (!isCreator(path, req.user._id)) {
      return res.status(403).json({
        message: "Only the creator can edit topics.",
      });
    }

    const progress = await LearningProgress.findOne({
      learningPath: id,
    });

    if (hasLearnerStarted(progress)) {
      return res.status(403).json({
        message: "Topics cannot be edited after the learner starts.",
      });
    }

    const topics = await LearningPathTopic.find({
      learningPath: id,
    });

    const topic = topics.find(
      (item) => item._id.toString() === topicId
    );

    if (!topic) {
      return res.status(404).json({
        message: "Topic not found in this learning path.",
      });
    }

    const updatedPrerequisites =
      prerequisites !== undefined
        ? prerequisites
        : topic.prerequisites;

    const validIds = new Set(
      topics.map((item) => item._id.toString())
    );

    for (const prerequisiteId of updatedPrerequisites) {
      if (
        !mongoose.Types.ObjectId.isValid(prerequisiteId) ||
        !validIds.has(prerequisiteId.toString())
      ) {
        return res.status(400).json({
          message: "A prerequisite topic does not belong to this path.",
        });
      }
    }

    // Validate before saving changes
    const candidateTopics = topics.map((item) => ({
      _id: item._id,
      title:
        item._id.toString() === topicId && title !== undefined
          ? title.trim()
          : item.title,
      prerequisites:
        item._id.toString() === topicId
          ? updatedPrerequisites
          : item.prerequisites,
    }));

    try {
      validateTopicGraph(candidateTopics);
    } catch (graphError) {
      return res.status(400).json({
        message: graphError.message,
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          message: "Topic title cannot be empty.",
        });
      }
      topic.title = title.trim();
    }

    if (description !== undefined) {
      topic.description = description.trim();
    }

    if (prerequisites !== undefined) {
      topic.prerequisites = prerequisites;
    }

    if (resources !== undefined) {
      topic.resources = resources;
    }

    await topic.save();

    return res.status(200).json({
      message: "Topic updated successfully.",
      topic,
    });
  } catch (error) {
    console.error("Update topic error:", error);

    return res.status(500).json({
      message: "Failed to update topic.",
    });
  }
};

// ==========================================
// 8. DELETE TOPIC
// ==========================================

const deleteTopic = async (req, res) => {
  try {
    const { id, topicId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(topicId)
    ) {
      return res.status(400).json({
        message: "Invalid path or topic ID.",
      });
    }

    const path = await LearningPath.findById(id);

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    if (!isCreator(path, req.user._id)) {
      return res.status(403).json({
        message: "Only the creator can delete topics.",
      });
    }

    const progress = await LearningProgress.findOne({
      learningPath: id,
    });

    if (hasLearnerStarted(progress)) {
      return res.status(403).json({
        message: "Topics cannot be deleted after the learner starts.",
      });
    }

    const topic = await LearningPathTopic.findOne({
      _id: topicId,
      learningPath: id,
    });

    if (!topic) {
      return res.status(404).json({
        message: "Topic not found.",
      });
    }

    // Prevent deleting a topic used as another topic's prerequisite
    const dependentTopic = await LearningPathTopic.findOne({
      learningPath: id,
      prerequisites: topicId,
    });

    if (dependentTopic) {
      return res.status(400).json({
        message: "Remove this topic from other prerequisites first.",
      });
    }

    await topic.deleteOne();

    // Keep topic order sequential
    const remainingTopics = await LearningPathTopic.find({
      learningPath: id,
    }).sort({ order: 1 });

    for (let index = 0; index < remainingTopics.length; index++) {
      remainingTopics[index].order = index + 1;
      await remainingTopics[index].save();
    }

    return res.status(200).json({
      message: "Topic deleted successfully.",
    });
  } catch (error) {
    console.error("Delete topic error:", error);

    return res.status(500).json({
      message: "Failed to delete topic.",
    });
  }
};

// ==========================================
// 9. MARK TOPIC AS COMPLETED
// ==========================================

const completeTopic = async (req, res) => {
  try {
    const { id, topicId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(topicId)
    ) {
      return res.status(400).json({
        message: "Invalid path or topic ID.",
      });
    }

    const path = await LearningPath.findById(id);

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    if (!isLearner(path, req.user._id)) {
      return res.status(403).json({
        message: "Only the assigned learner can complete topics.",
      });
    }

    const topic = await LearningPathTopic.findOne({
      _id: topicId,
      learningPath: id,
    });

    if (!topic) {
      return res.status(404).json({
        message: "Topic not found in this learning path.",
      });
    }

    const progress = await LearningProgress.findOne({
      learningPath: id,
      learner: req.user._id,
    });

    if (!progress) {
      return res.status(404).json({
        message: "Learning progress not found.",
      });
    }

    const completedIds = new Set(
      progress.completedTopics.map((item) => item.toString())
    );

    if (completedIds.has(topicId)) {
      return res.status(200).json({
        message: "Topic is already completed.",
        percentage: progress.percentage,
      });
    }

    // Check that all prerequisites are completed
    const prerequisitesCompleted = topic.prerequisites.every(
      (prerequisiteId) =>
        completedIds.has(prerequisiteId.toString())
    );

    if (!prerequisitesCompleted) {
      return res.status(403).json({
        message: "Complete the prerequisite topics first.",
      });
    }

    progress.completedTopics.push(topic._id);
    progress.lastAccessedAt = new Date();

    const totalTopics = await LearningPathTopic.countDocuments({
      learningPath: id,
    });

    progress.percentage =
      totalTopics === 0
        ? 0
        : Math.round(
            (progress.completedTopics.length / totalTopics) * 100
          );

    await progress.save();

    if (progress.percentage === 100) {
      path.status = "Completed";
    }

    await path.save();

    return res.status(200).json({
      message: "Topic completed successfully.",
      percentage: progress.percentage,
      completedTopics: progress.completedTopics.length,
      totalTopics,
    });
  } catch (error) {
    console.error("Complete topic error:", error);

    return res.status(500).json({
      message: "Failed to complete topic.",
    });
  }
};

// ==========================================
// 10. DELETE ENTIRE LEARNING PATH
// ==========================================

const deleteLearningPath = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid learning path ID.",
      });
    }

    const path = await LearningPath.findById(id);

    if (!path) {
      return res.status(404).json({
        message: "Learning path not found.",
      });
    }

    if (!isCreator(path, req.user._id)) {
      return res.status(403).json({
        message: "Only the creator can delete this path.",
      });
    }

    await LearningPathTopic.deleteMany({
      learningPath: id,
    });

    await LearningProgress.deleteOne({
      learningPath: id,
    });

    await path.deleteOne();

    return res.status(200).json({
      message: "Learning path and its progress deleted successfully.",
    });
  } catch (error) {
    console.error("Delete learning path error:", error);

    return res.status(500).json({
      message: "Failed to delete learning path.",
    });
  }
};

module.exports = {
  createLearningPath,
  getCreatedPaths,
  getAssignedPaths,
  getLearningPathDetails,
  addTopic,
  updateLearningPath,
  updateTopic,
  deleteTopic,
  completeTopic,
  deleteLearningPath,
};
