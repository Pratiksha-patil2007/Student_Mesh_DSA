
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getConversationMessages,
  sendMessage,
  sendAttachment,
  verifyConversationAccess,
} = require("../controllers/messageController");

// Protect all message routes
router.use(protect);

// Get conversation messages
router.get("/:conversationId", getConversationMessages);

// Send text or link message
router.post("/:conversationId", sendMessage);

// Upload and send PDF or image attachment
router.post(
  "/:conversationId/attachment",
  verifyConversationAccess,
  upload.single("attachment"),
  sendAttachment
);

module.exports = router;
