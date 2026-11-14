
const dns = require("dns");
dns.setServers(["10.167.46.38"]);
const express = require("express");
const cors = require("cors");
require("dotenv").config();


const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const learningGoalRoutes = require("./routes/learningGoalRoutes");
const mentorRoutes = require("./routes/mentorRoutes");
const skillMatchingRoutes = require("./routes/skillMatchingRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/learning-goals", learningGoalRoutes);
app.use("/api/mentors", mentorRoutes);
app.use("/api/skill-matching", skillMatchingRoutes);
app.use("/api/connections", connectionRoutes);
// Test route
app.get("/", (req, res) => {
  res.send("Student Mesh Backend is Running!");
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
