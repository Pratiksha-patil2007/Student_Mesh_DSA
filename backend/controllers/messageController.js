
const mongoose = require("mongoose");

const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const Connection = require("../models/Connection");

// Check whether the conversation exists and the students
// are still connected.
const getAuthorizedConversation = async (conversationId, currentUserId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: currentUserId,
  });

  if (!conversation) {
    return null;
  }

  const otherParticipant = conversation.participants.find(
    (participant) =>
      participant.toString() !== currentUserId.toString()
  );

  if (!otherParticipant) {
    return null;
  }

  const acceptedConnection = await Connection.findOne({
    status: "accepted",
    $or: [
      {
        requester: currentUserId,
        recipient: otherParticipant,
      },
      {
        requester: otherParticipant,
        recipient: currentUserId,
      },
    ],
  });

  return acceptedConnection ? conversation : null;
};

// Verify access BEFORE uploading a file to Cloudinary.
const verifyConversationAccess = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await getAuthorizedConversation(
      conversationId,
      req.user._id
    );

    if (!conversation) {
      return res.status(403).json({
        message: "Conversation access denied. An accepted connection is required.",
      });
    }

    req.conversation = conversation;

    next();
  } catch (error) {
    console.error("Conversation authorization error:", error);

    return res.status(500).json({
      message: "Server error while verifying conversation access.",
    });
  }
};

// Get messages from a conversation
const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await getAuthorizedConversation(
      conversationId,
      req.user._id
    );

    if (!conversation) {
      return res.status(403).json({
        message: "Conversation access denied.",
      });
    }

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate("sender", "fullName profilePicture")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      message: "Server error while fetching messages.",
    });
  }
};

// Send text or link message
const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, messageType = "text", linkUrl } = req.body;
    const currentUserId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await getAuthorizedConversation(
      conversationId,
      currentUserId
    );

    if (!conversation) {
      return res.status(403).json({
        message: "Conversation access denied.",
      });
    }

    if (!["text", "link"].includes(messageType)) {
      return res.status(400).json({
        message: "Invalid message type.",
      });
    }

    if (messageType === "text" && (!content || !content.trim())) {
      return res.status(400).json({
        message: "Message cannot be empty.",
      });
    }

    if (messageType === "link") {
      try {
        const parsedUrl = new URL(linkUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          message: "Please provide a valid HTTP or HTTPS link.",
        });
      }
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: currentUserId,
      messageType,
      content: messageType === "text" ? content.trim() : "",
      linkUrl: messageType === "link" ? linkUrl : null,
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;

    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "fullName profilePicture");

    return res.status(201).json({
      message: "Message sent successfully!",
      newMessage: populatedMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      message: "Server error while sending message.",
    });
  }
};

// Upload PDF or image attachment
const sendAttachment = async (req, res) => {
  try {
    const conversation = req.conversation;

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file to upload.",
      });
    }

    const isPDF = req.file.mimetype === "application/pdf";
    const isImage = req.file.mimetype.startsWith("image/");

    if (!isPDF && !isImage) {
      return res.status(400).json({
        message: "Only PDF and image attachments are allowed.",
      });
    }

    const messageType = isPDF ? "file" : "image";

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      messageType,
      content: "",
      attachment: {
        fileName: req.file.originalname,
        fileUrl: req.file.path,
        fileSize: req.file.size || null,
        mimeType: req.file.mimetype,
      },
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;

    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "fullName profilePicture");

    // Notify both students in real time.
    const io = req.app.get("io");

    if (io) {
      io.to(`conversation:${conversation._id}`).emit(
        "new-message",
        populatedMessage
      );
    }

    return res.status(201).json({
      message: "Attachment sent successfully!",
      newMessage: populatedMessage,
    });
  } catch (error) {
    console.error("Send attachment error:", error);

    return res.status(500).json({
      message: "Server error while uploading attachment.",
    });
  }
};

module.exports = {
  getConversationMessages,
  sendMessage,
  sendAttachment,
  verifyConversationAccess,
};
