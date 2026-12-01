
const mongoose = require("mongoose");

const learningSessionSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    scheduledAt: {
      type: Date,
      required: true,
    },

    durationMinutes: {
      type: Number,
      required: true,
      min: 15,
      max: 240,
      default: 60,
    },

    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled",
    },

    responseStatus: {
      type: String,
      enum: ["Pending", "Accepted", "Declined"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent a student from scheduling a session with themselves
learningSessionSchema.pre("validate", function () {
  if (
    this.organizer &&
    this.participant &&
    this.organizer.toString() === this.participant.toString()
  ) {
    this.invalidate(
      "participant",
      "You cannot schedule a session with yourself."
    );
  }
});

// Useful indexes
learningSessionSchema.index({ organizer: 1, scheduledAt: 1 });
learningSessionSchema.index({ participant: 1, scheduledAt: 1 });

module.exports = mongoose.model("LearningSession", learningSessionSchema);
