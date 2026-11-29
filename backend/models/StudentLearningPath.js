
const mongoose = require("mongoose");

const studentLearningPathSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    learningGoal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningGoal",
      required: true,
    },

    topics: [
      {
        topic: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "LearningTopic",
          required: true,
        },

        order: {
          type: Number,
          required: true,
        },

        level: {
          type: Number,
          default: 0,
        },

        status: {
          type: String,
          enum: ["Locked", "Available", "In Progress", "Completed"],
          default: "Locked",
        },

        completedAt: {
          type: Date,
          default: null,
        },
      },
    ],

    overallProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
    },
  },
  {
    timestamps: true,
  }
);

studentLearningPathSchema.index(
  { student: 1, learningGoal: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "StudentLearningPath",
  studentLearningPathSchema
);
