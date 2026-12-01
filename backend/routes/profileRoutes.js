
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getMyProfile,
  updateMyProfile,
} = require("../controllers/profileController");

// All profile routes require authentication
router.use(protect);

// Get logged-in student's profile
router.get("/", getMyProfile);

// Update logged-in student's profile
router.put("/", updateMyProfile);

module.exports = router;
