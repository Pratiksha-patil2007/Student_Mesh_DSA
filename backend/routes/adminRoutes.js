
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
  getAllStudents,
  getStudentById,
  updateStudentStatus,
  deleteStudent,
    getAllSkills,
    adminDeleteSkill,   
    getAllConnections,
    adminDeleteConnection,  
    getConnectionGraph,
    getActivityMonitoring,
} = require("../controllers/adminController");

// All routes require admin authentication
router.use(protect, admin);

// Student management
router.get("/students", getAllStudents);
router.get("/students/:id", getStudentById);
router.patch("/students/:id/status", updateStudentStatus);
router.delete("/students/:id", deleteStudent);

// ADMIN CONNECTIONS
router.get("/connections", getAllConnections);
router.delete("/connections/:id", adminDeleteConnection);

// ADMIN SKILLS
router.get("/skills", getAllSkills);
router.delete("/skills/:id", adminDeleteSkill);
router.get("/connections/graph", getConnectionGraph);
router.get("/activity", getActivityMonitoring);
module.exports = router;
