
const express = require("express");
const router = express.Router();

const {
  createSession,
  getMySessions,
  respondToSession,
  cancelSession,
  completeSession,
} = require("../controllers/learningSessionController");

const { protect } = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// Schedule a session
router.post("/", createSession);

// Get logged-in student's sessions
router.get("/", getMySessions);

// Accept or decline an invitation
router.patch("/:id/respond", respondToSession);

// Cancel a session
router.patch("/:id/cancel", cancelSession);

// Mark a session as completed
router.patch("/:id/complete", completeSession);

module.exports = router;
