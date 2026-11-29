
const mongoose = require("mongoose");
const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const Connection = require("../models/Connection");

// Create or retrieve a one-to-one conversation
const createOrGetConversation = async (req, res) => {
  try {
    const { studentId } = req.body;
    const currentUserId = req.user._id;

    // Validate student ID
    if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        message: "Please provide a valid student ID.",
      });
    }

    // Prevent chatting with yourself
    if (currentUserId.toString() === studentId.toString()) {
      return res.status(400).json({
        message: "You cannot create a conversation with yourself.",
      });
    }

    // Check whether the other student exists and is active
    const User = require("../models/User");

    const otherStudent = await User.findOne({
      _id: studentId,
      role: "student",
      status: "active",
    });

    if (!otherStudent) {
      return res.status(404).json({
        message: "Student not found or inactive.",
      });
    }

    // Check whether an accepted connection exists
    const acceptedConnection = await Connection.findOne({
      status: "accepted",
      $or: [
        {
          requester: currentUserId,
          recipient: studentId,
        },
        {
          requester: studentId,
          recipient: currentUserId,
        },
      ],
    });

    if (!acceptedConnection) {
      return res.status(403).json({
        message: "You can only chat with accepted connections.",
      });
    }

    // Generate a consistent conversation key
    const participantIds = [
      currentUserId.toString(),
      studentId.toString(),
    ].sort();

    const conversationKey = participantIds.join("_");

    // Check whether conversation already exists
    let conversation = await Conversation.findOne({
      conversationKey,
    });

    // Create conversation if it does not exist
    if (!conversation) {
      try {
        conversation = await Conversation.create({
          participants: participantIds,
          conversationKey,
        });
      } catch (error) {
        // Handle simultaneous conversation creation
        if (error.code === 11000) {
          conversation = await Conversation.findOne({
            conversationKey,
          });
        } else {
          throw error;
        }
      }
    }

    return res.status(200).json({
      message: "Conversation opened successfully!",
      conversation,
    });
  } catch (error) {
    console.error("Create conversation error:", error);

    return res.status(500).json({
      message: "Server error while opening conversation.",
    });
  }
};
// Get all conversations of the logged-in student
const getMyConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const conversations = await Conversation.find({
      participants: currentUserId,
    })
      .populate("participants", "fullName profilePicture college")
      .populate({
        path: "lastMessage",
        select: "content messageType sender createdAt",
      })
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    // Identify the other participant in each conversation
    const formattedConversations = conversations.map((conversation) => {
      const otherStudent = conversation.participants.find(
        (student) =>
          student._id.toString() !== currentUserId.toString()
      );

      return {
        _id: conversation._id,
        student: otherStudent,
        lastMessage: conversation.lastMessage,
        lastMessageAt: conversation.lastMessageAt,
      };
    });

    return res.status(200).json({
      count: formattedConversations.length,
      conversations: formattedConversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      message: "Server error while fetching conversations.",
    });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, messageType = "text", linkUrl } = req.body;
    const currentUserId = req.user._id;

    // Validate conversation ID
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: "Invalid conversation ID.",
      });
    }

    // Check conversation and participant access
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: currentUserId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found or access denied.",
      });
    }

    // Validate message type
    if (!["text", "link"].includes(messageType)) {
      return res.status(400).json({
        message: "Invalid message type.",
      });
    }

    // Validate text message
    if (messageType === "text" && (!content || !content.trim())) {
      return res.status(400).json({
        message: "Message content cannot be empty.",
      });
    }

    // Validate link message
    if (messageType === "link") {
      if (!linkUrl) {
        return res.status(400).json({
          message: "Please provide a link.",
        });
      }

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

    // Create message
    const message = await Message.create({
      conversation: conversationId,
      sender: currentUserId,
      messageType,
      content: messageType === "text" ? content.trim() : "",
      linkUrl: messageType === "link" ? linkUrl : null,
    });

    // Update conversation's latest message
    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();

    // Return populated message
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

module.exports = {
  createOrGetConversation,
    getMyConversations, 
sendMessage,
};
