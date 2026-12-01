
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  getStudentNotifications,
} = require("../controllers/studentNotificationController");

router.get("/", protect, getStudentNotifications);

module.exports = router;
