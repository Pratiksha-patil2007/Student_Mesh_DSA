
require("dotenv").config();

// ==========================================
// DNS CONFIGURATION - MONGODB ATLAS
// ==========================================

const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

// ==========================================
// IMPORTS
// ==========================================

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

// Database
const connectDB = require("./config/db");

// Models
const User = require("./models/User");
const Connection = require("./models/Connection");
const Conversation = require("./models/Conversation");
const Message = require("./models/Message");

// Routes
const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const learningGoalRoutes = require("./routes/learningGoalRoutes");
const mentorRoutes = require("./routes/mentorRoutes");
const skillMatchingRoutes = require("./routes/skillMatchingRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const conversationRoutes = require("./routes/conversationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const learningPathRoutes = require("./routes/learningPathRoutes");
const progressRoutes = require("./routes/progressRoutes");
const learningSessionRoutes = require("./routes/learningSessionRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const studentNotificationRoutes = require("./routes/studentNotificationRoutes");

// ==========================================
// EXPRESS AND HTTP SERVER
// ==========================================

const app = express();
const server = http.createServer(app);

// ==========================================
// SOCKET.IO CONFIGURATION
// ==========================================

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// ==========================================
// DSA 1: HASH MAP - ONLINE STUDENTS
// Key: Student ID
// Value: Set of active socket IDs
// ==========================================

const onlineUsers = new Map();

app.set("io", io);
app.set("onlineUsers", onlineUsers);

// ==========================================
// DSA 2: FIFO QUEUE - MESSAGE PROCESSING
// ==========================================

const messageQueue = [];
let isProcessingQueue = false;

function enqueueMessage(job) {
  messageQueue.push(job);
  void processMessageQueue();
}

async function processMessageQueue() {
  if (isProcessingQueue) return;

  isProcessingQueue = true;

  try {
    while (messageQueue.length > 0) {
      const job = messageQueue.shift();

      try {
        await job();
      } catch (error) {
        console.error("Message queue error:", error);
      }
    }
  } finally {
    isProcessingQueue = false;
  }
}

// ==========================================
// EXPRESS MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/learning-goals", learningGoalRoutes);
app.use("/api/mentors", mentorRoutes);
app.use("/api/skill-matching", skillMatchingRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/learning-paths", learningPathRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/learning-sessions", learningSessionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/notifications", studentNotificationRoutes);
app.use("/api/student/notifications", studentNotificationRoutes);

app.get("/", (req, res) => {
  res.send("Student Mesh Backend is Running!");
});

// ==========================================
// SOCKET.IO AUTHENTICATION
// ==========================================

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication token required."));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select(
      "_id fullName role status"
    );

    if (!user || user.status !== "active") {
      return next(new Error("User not authorized."));
    }

    socket.data.userId = user._id.toString();
    socket.data.fullName = user.fullName;

    next();
  } catch (error) {
    console.error("Socket authentication error:", error.message);
    next(new Error("Socket authentication failed."));
  }
});

// ==========================================
// SOCKET.IO CONNECTION HANDLING
// ==========================================

io.on("connection", (socket) => {
  const userId = socket.data.userId;

  // Add student to online users Hash Map
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socket.id);

  console.log(`${socket.data.fullName} connected`);
  console.log("Online students:", onlineUsers.size);

  // Broadcast online student IDs
  io.emit("online-users", Array.from(onlineUsers.keys()));

  // ========================================
  // JOIN CONVERSATION ROOM
  // ========================================

  socket.on("join-conversation", async (conversationId, callback) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        throw new Error("Invalid conversation ID.");
      }

      // Check whether student belongs to conversation
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: userId,
      });

      if (!conversation) {
        throw new Error(
          "You are not authorized to join this conversation."
        );
      }

      const otherParticipant = conversation.participants.find(
        (participant) => participant.toString() !== userId
      );

      if (!otherParticipant) {
        throw new Error("Conversation participant not found.");
      }

      // Verify accepted connection
      const acceptedConnection = await Connection.findOne({
        status: "accepted",
        $or: [
          {
            requester: userId,
            recipient: otherParticipant,
          },
          {
            requester: otherParticipant,
            recipient: userId,
          },
        ],
      });

      if (!acceptedConnection) {
        throw new Error("An accepted connection is required to chat.");
      }

      const room = `conversation:${conversationId}`;

      await socket.join(room);

      console.log(
        `${socket.data.fullName} joined conversation ${conversationId}`
      );

      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Conversation joined successfully.",
        });
      }
    } catch (error) {
      console.error("Join conversation failed:", error.message);

      if (typeof callback === "function") {
        callback({
          success: false,
          message: error.message,
        });
      }
    }
  });

  // ========================================
  // REAL-TIME MESSAGE SENDING
  // ========================================

  socket.on("send-message", (payload, callback) => {
    console.log("Send message event received");
    console.log("Acknowledgement callback:", typeof callback);

    // Helper for sending acknowledgement
    const acknowledge = (response) => {
      if (typeof callback === "function") {
        try {
          callback(response);
          console.log(
            "Message acknowledgement sent:",
            response.success
          );
        } catch (error) {
          console.error("Acknowledgement error:", error.message);
        }
      } else {
        console.error("Acknowledgement callback is missing.");
      }
    };

    // Add message job to FIFO Queue
    enqueueMessage(async () => {
      try {
        const { conversationId, content } = payload || {};

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
          throw new Error("Invalid conversation ID.");
        }

        if (typeof content !== "string" || !content.trim()) {
          throw new Error("Message cannot be empty.");
        }

        if (content.trim().length > 5000) {
          throw new Error("Message is too long.");
        }

        const room = `conversation:${conversationId}`;

        // Ensure sender joined authorized room
        if (!socket.rooms.has(room)) {
          throw new Error(
            "Join the conversation before sending a message."
          );
        }

        // Verify conversation access
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId,
        });

        if (!conversation) {
          throw new Error(
            "Conversation not found or access denied."
          );
        }

        const otherParticipant = conversation.participants.find(
          (participant) => participant.toString() !== userId
        );

        if (!otherParticipant) {
          throw new Error("Conversation participant not found.");
        }

        // Verify accepted connection still exists
        const acceptedConnection = await Connection.findOne({
          status: "accepted",
          $or: [
            {
              requester: userId,
              recipient: otherParticipant,
            },
            {
              requester: otherParticipant,
              recipient: userId,
            },
          ],
        });

        if (!acceptedConnection) {
          throw new Error(
            "You are no longer connected to this student."
          );
        }

        // Save message in MongoDB
        const message = await Message.create({
          conversation: conversationId,
          sender: userId,
          messageType: "text",
          content: content.trim(),
        });

        // Update latest conversation message
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageAt: message.createdAt,
        });

        await message.populate(
          "sender",
          "fullName profilePicture"
        );

        // Broadcast saved message to both students
        io.to(room).emit("new-message", message);

        console.log(
          `Message sent by ${socket.data.fullName} in ${conversationId}`
        );

        // Send success acknowledgement
        acknowledge({
          success: true,
          message: "Message sent successfully.",
          newMessage: message,
        });
      } catch (error) {
        console.error("Message sending failed:", error.message);

        acknowledge({
          success: false,
          message: error.message || "Message could not be sent.",
        });
      }
    });
  });

  // ========================================
  // DISCONNECT
  // ========================================

  socket.on("disconnect", () => {
    const userSockets = onlineUsers.get(userId);

    if (userSockets) {
      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(userId);
      }
    }

    console.log(`${socket.data.fullName} disconnected`);
    console.log("Online students:", onlineUsers.size);

    io.emit("online-users", Array.from(onlineUsers.keys()));
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await connectDB();

    console.log("MongoDB Connected Successfully");

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO is ready!");
      console.log("Hash Map and FIFO Message Queue are ready!");
    });
  } catch (error) {
    console.error("MongoDB / Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
