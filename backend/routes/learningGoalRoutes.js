
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  addLearningGoal,
  getMyLearningGoals,
  updateLearningGoal,
  deleteLearningGoal,
} = require("../controllers/learningGoalController");

// All routes require student authentication
router.use(protect);

// Add a learning goal
router.post("/", addLearningGoal);

// Get logged-in student's learning goals
router.get("/", getMyLearningGoals);

// Update a learning goal
router.put("/:id", updateLearningGoal);

// Delete a learning goal
router.delete("/:id", deleteLearningGoal);

module.exports = router;
