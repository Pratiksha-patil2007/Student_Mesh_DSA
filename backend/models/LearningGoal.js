
const mongoose = require("mongoose");
const LearningGoal = require("../models/LearningGoal");
const learningGoalSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Programming",
        "Web Development",
        "Database",
        "Data Structures & Algorithms",
        "Artificial Intelligence",
        "Tools & Technologies",
        "Other",
      ],
    },

    targetDate: {
      type: Date,
      default: null,
    },

    progress: {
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

learningGoalSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model("LearningGoal", learningGoalSchema);
