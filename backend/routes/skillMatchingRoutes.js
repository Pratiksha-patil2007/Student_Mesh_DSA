
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getSkillMatches,
} = require("../controllers/skillMatchingController");

// Only logged-in students can access skill matching
router.get("/", protect, getSkillMatches);

module.exports = router;
