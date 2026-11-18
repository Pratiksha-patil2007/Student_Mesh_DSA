
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createOrGetConversation,
  getMyConversations,
} = require("../controllers/conversationController");

// All conversation routes require authentication
router.use(protect);

// Create or retrieve a conversation
router.post("/", createOrGetConversation);

// Get all conversations of logged-in student
router.get("/", getMyConversations);

module.exports = router;
