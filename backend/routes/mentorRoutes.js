
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getRecommendedMentors,
} = require("../controllers/mentorController");

// Get recommended mentors for logged-in student
router.get("/", protect, getRecommendedMentors);

module.exports = router;
