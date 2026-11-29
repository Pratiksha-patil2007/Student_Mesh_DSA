
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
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
} = require("../controllers/learningPathController");

router.use(protect);

// Create and assign a learning path
router.post("/", createLearningPath);

// View created and assigned paths
router.get("/created", getCreatedPaths);
router.get("/assigned", getAssignedPaths);

// Add a topic
router.post("/:id/topics", addTopic);

// View one learning path
router.get("/:id", getLearningPathDetails);

// Update path information
router.put("/:id", updateLearningPath);

// Update or delete a topic
router.put("/:id/topics/:topicId", updateTopic);
router.delete("/:id/topics/:topicId", deleteTopic);

// Complete a topic
router.put(
  "/:id/topics/:topicId/complete",
  completeTopic
);

// Delete entire learning path
router.delete("/:id", deleteLearningPath);

module.exports = router;
