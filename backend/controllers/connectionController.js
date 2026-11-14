
const mongoose = require("mongoose");

const User = require("../models/User");
const Connection = require("../models/Connection");

// ==========================================
// 1. SEND CONNECTION REQUEST
// ==========================================

const sendConnectionRequest = async (req, res) => {
  try {
    const requesterId = req.user._id;
    const { recipientId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(recipientId)) {
      return res.status(400).json({
        message: "Invalid student ID.",
      });
    }

    if (requesterId.toString() === recipientId) {
      return res.status(400).json({
        message: "You cannot connect with yourself.",
      });
    }

    // Check whether recipient exists and is an active student
    const recipient = await User.findOne({
      _id: recipientId,
      role: "student",
      status: "active",
    });

    if (!recipient) {
      return res.status(404).json({
        message: "Student not found or account is inactive.",
      });
    }

    // Check both directions to prevent duplicate requests
    const existingConnection = await Connection.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId },
      ],
    });

    if (existingConnection) {
      if (existingConnection.status === "accepted") {
        return res.status(409).json({
          message: "You are already connected with this student.",
        });
      }

      if (
        existingConnection.requester.toString() ===
        requesterId.toString()
      ) {
        return res.status(409).json({
          message: "Connection request already sent.",
        });
      }

      return res.status(409).json({
        message: "This student has already sent you a request. Please check incoming requests.",
      });
    }

    // Create new request
    const connection = await Connection.create({
      requester: requesterId,
      recipient: recipientId,
      status: "pending",
    });

    return res.status(201).json({
      message: "Connection request sent successfully!",
      connection,
    });
  } catch (error) {
    console.error("Send connection request error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Connection request already exists.",
      });
    }

    return res.status(500).json({
      message: "Failed to send connection request.",
    });
  }
};

// ==========================================
// 2. GET INCOMING REQUESTS
// ==========================================

const getIncomingRequests = async (req, res) => {
  try {
    console.log("INCOMING FUNCTION CALLED!");
    console.log("Logged-in Student ID:", req.user._id.toString());

    const requests = await Connection.find({
      recipient: req.user._id,
      status: "pending",
    })
      .populate("requester", "fullName email college profilePicture")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Incoming requests error:", error);
    return res.status(500).json({
      message: "Failed to fetch incoming requests.",
    });
  }
};

// ==========================================
// 3. GET SENT REQUESTS
// ==========================================

const getSentRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      requester: req.user._id,
      status: "pending",
    })
      .populate("recipient", "fullName email college profilePicture")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Sent requests error:", error);

    return res.status(500).json({
      message: "Failed to fetch sent requests.",
    });
  }
};

// ==========================================
// 4. ACCEPT CONNECTION REQUEST
// ==========================================

const acceptConnectionRequest = async (req, res) => {
  try {
    const { connectionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(connectionId)) {
      return res.status(400).json({
        message: "Invalid connection ID.",
      });
    }

    // Only the recipient can accept the request
    const connection = await Connection.findOne({
      _id: connectionId,
      recipient: req.user._id,
      status: "pending",
    });

    if (!connection) {
      return res.status(404).json({
        message: "Pending connection request not found.",
      });
    }

    connection.status = "accepted";
    connection.acceptedAt = new Date();

    await connection.save();

    return res.status(200).json({
      message: "Connection request accepted successfully!",
      connection,
    });
  } catch (error) {
    console.error("Accept connection error:", error);

    return res.status(500).json({
      message: "Failed to accept connection request.",
    });
  }
};

// ==========================================
// 5. REJECT OR CANCEL REQUEST
// ==========================================

const removePendingRequest = async (req, res) => {
  try {
    const { connectionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(connectionId)) {
      return res.status(400).json({
        message: "Invalid connection ID.",
      });
    }

    // Recipient can reject; requester can cancel
    const connection = await Connection.findOne({
      _id: connectionId,
      status: "pending",
      $or: [
        { requester: req.user._id },
        { recipient: req.user._id },
      ],
    });

    if (!connection) {
      return res.status(404).json({
        message: "Pending request not found or you are not authorized.",
      });
    }

    await connection.deleteOne();

    const action =
      connection.requester.toString() === req.user._id.toString()
        ? "cancelled"
        : "rejected";

    return res.status(200).json({
      message: `Connection request ${action} successfully!`,
    });
  } catch (error) {
    console.error("Remove pending request error:", error);

    return res.status(500).json({
      message: "Failed to remove connection request.",
    });
  }
};

// ==========================================
// 6. GET ACCEPTED CONNECTIONS
// ==========================================

const getMyConnections = async (req, res) => {
  try {
    const connections = await Connection.find({
      status: "accepted",
      $or: [
        { requester: req.user._id },
        { recipient: req.user._id },
      ],
    })
      .populate("requester", "fullName email college profilePicture")
      .populate("recipient", "fullName email college profilePicture")
      .sort({ acceptedAt: -1 });

    // Return the other student in each connection
    const myConnections = connections
      .map((connection) => {
        const isRequester =
          connection.requester._id.toString() ===
          req.user._id.toString();

        return {
          connectionId: connection._id,
          student: isRequester
            ? connection.recipient
            : connection.requester,
          connectedAt: connection.acceptedAt,
        };
      })
      .filter((item) => item.student);

    return res.status(200).json({
      count: myConnections.length,
      connections: myConnections,
    });
  } catch (error) {
    console.error("Get connections error:", error);

    return res.status(500).json({
      message: "Failed to fetch connections.",
    });
  }
};

// ==========================================
// 7. REMOVE ACCEPTED CONNECTION
// ==========================================

const removeConnection = async (req, res) => {
  try {
    const { connectionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(connectionId)) {
      return res.status(400).json({
        message: "Invalid connection ID.",
      });
    }

    const connection = await Connection.findOne({
      _id: connectionId,
      status: "accepted",
      $or: [
        { requester: req.user._id },
        { recipient: req.user._id },
      ],
    });

    if (!connection) {
      return res.status(404).json({
        message: "Connection not found or you are not authorized.",
      });
    }

    await connection.deleteOne();

    return res.status(200).json({
      message: "Connection removed successfully!",
    });
  } catch (error) {
    console.error("Remove connection error:", error);

    return res.status(500).json({
      message: "Failed to remove connection.",
    });
  }
};

module.exports = {
  sendConnectionRequest,
  getIncomingRequests,
  getSentRequests,
  acceptConnectionRequest,
  removePendingRequest,
  getMyConnections,
  removeConnection,
};
