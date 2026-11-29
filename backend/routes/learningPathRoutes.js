
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  generateStudentLearningPath,
  completeLearningTopic,
  getLearningTopicDetails,
} = require("../controllers/learningPathController");

router.use(protect);

// Generate or retrieve a learning path
router.get("/:goalId", generateStudentLearningPath);

// Get one topic with its learning resources
router.get(
  "/:goalId/topics/:topicId",
  getLearningTopicDetails
);

// Complete a topic
router.put(
  "/:goalId/topics/:topicId/complete",
  completeLearningTopic
);

module.exports = router;
