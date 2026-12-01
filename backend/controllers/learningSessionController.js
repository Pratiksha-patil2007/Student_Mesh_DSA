
const mongoose = require("mongoose");
const LearningSession = require("../models/LearningSession");
const Connection = require("../models/Connection");
const User = require("../models/User");

// 1. Schedule a learning session
const createSession = async (req, res) => {
  try {
    const { topic, description, participantId, scheduledAt, durationMinutes } =
      req.body;

    if (!topic || !participantId || !scheduledAt || !durationMinutes) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required session details.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(participantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid participant.",
      });
    }

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can schedule learning sessions.",
      });
    }

    if (req.user._id.toString() === participantId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot schedule a session with yourself.",
      });
    }

    const participant = await User.findOne({
      _id: participantId,
      role: "student",
      status: "active",
    });

    if (!participant) {
      return res.status(404).json({
        success: false,
        message: "Participant not found or unavailable.",
      });
    }

    // Check whether an accepted connection exists in either direction
    const connection = await Connection.findOne({
      status: "accepted",
      $or: [
        { requester: req.user._id, recipient: participantId },
        { requester: participantId, recipient: req.user._id },
      ],
    });

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "You can schedule sessions only with connected students.",
      });
    }

    const sessionDate = new Date(scheduledAt);

    if (Number.isNaN(sessionDate.getTime()) || sessionDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future date and time.",
      });
    }

    const duration = Number(durationMinutes);

    if (!Number.isInteger(duration) || duration < 15 || duration > 240) {
      return res.status(400).json({
        success: false,
        message: "Duration must be between 15 and 240 minutes.",
      });
    }

    const session = await LearningSession.create({
      topic: topic.trim(),
      description: description || "",
      organizer: req.user._id,
      participant: participantId,
      scheduledAt: sessionDate,
      durationMinutes: duration,
    });

    const populatedSession = await LearningSession.findById(session._id)
      .populate("organizer", "fullName email profilePicture")
      .populate("participant", "fullName email profilePicture");

    res.status(201).json({
      success: true,
      message: "Learning session scheduled successfully.",
      session: populatedSession,
    });
  } catch (error) {
    console.error("Create session error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to schedule learning session.",
    });
  }
};

// 2. Get sessions for the logged-in student
const getMySessions = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view learning sessions.",
      });
    }

    const sessions = await LearningSession.find({
      $or: [
        { organizer: req.user._id },
        { participant: req.user._id },
      ],
    })
      .populate("organizer", "fullName email profilePicture")
      .populate("participant", "fullName email profilePicture")
      .sort({ scheduledAt: 1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("Get sessions error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch learning sessions.",
    });
  }
};

// 3. Accept or decline an invitation
const respondToSession = async (req, res) => {
  try {
    const { response } = req.body;

    if (!["Accepted", "Declined"].includes(response)) {
      return res.status(400).json({
        success: false,
        message: "Response must be Accepted or Declined.",
      });
    }

    const session = await LearningSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Learning session not found.",
      });
    }

    if (session.participant.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the invited student can respond.",
      });
    }

    if (
      session.status !== "Scheduled" ||
      session.responseStatus !== "Pending"
    ) {
      return res.status(400).json({
        success: false,
        message: "This invitation can no longer be responded to.",
      });
    }

    session.responseStatus = response;

    if (response === "Declined") {
      session.status = "Cancelled";
    }

    await session.save();

    res.status(200).json({
      success: true,
      message: `Session invitation ${response.toLowerCase()}.`,
      session,
    });
  } catch (error) {
    console.error("Respond to session error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to respond to session invitation.",
    });
  }
};

// 4. Cancel a session
const cancelSession = async (req, res) => {
  try {
    const session = await LearningSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Learning session not found.",
      });
    }

    if (session.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the session organiser can cancel this session.",
      });
    }

    if (session.status !== "Scheduled") {
      return res.status(400).json({
        success: false,
        message: "This session cannot be cancelled.",
      });
    }

    session.status = "Cancelled";
    await session.save();

    res.status(200).json({
      success: true,
      message: "Learning session cancelled successfully.",
      session,
    });
  } catch (error) {
    console.error("Cancel session error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to cancel learning session.",
    });
  }
};

// 5. Mark a session as completed
const completeSession = async (req, res) => {
  try {
    const session = await LearningSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Learning session not found.",
      });
    }

    if (session.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the session organiser can complete this session.",
      });
    }

    if (
      session.status !== "Scheduled" ||
      session.responseStatus !== "Accepted"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only accepted, scheduled sessions can be completed.",
      });
    }

    const sessionEndTime =
      session.scheduledAt.getTime() + session.durationMinutes * 60000;

    if (Date.now() < sessionEndTime) {
      return res.status(400).json({
        success: false,
        message: "The session cannot be completed before its scheduled end time.",
      });
    }

    session.status = "Completed";
    await session.save();

    res.status(200).json({
      success: true,
      message: "Learning session marked as completed.",
      session,
    });
  } catch (error) {
    console.error("Complete session error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to complete learning session.",
    });
  }
};

module.exports = {
  createSession,
  getMySessions,
  respondToSession,
  cancelSession,
  completeSession,
};
