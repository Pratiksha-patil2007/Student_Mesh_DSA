
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  sendConnectionRequest,
  getIncomingRequests,
  getSentRequests,
  acceptConnectionRequest,
  removePendingRequest,
  getMyConnections,
  removeConnection,
} = require("../controllers/connectionController");

// All connection APIs require login
router.use(protect);

// Send a connection request
router.post("/send", sendConnectionRequest);

// Get incoming requests
router.get("/incoming", getIncomingRequests);

// Get sent requests
router.get("/sent", getSentRequests);

// Accept an incoming request
router.put("/accept/:connectionId", acceptConnectionRequest);

// Reject or cancel a pending request
router.delete("/request/:connectionId", removePendingRequest);

// Get accepted connections
router.get("/", getMyConnections);

// Remove an accepted connection
router.delete("/:connectionId", removeConnection);

module.exports = router;
