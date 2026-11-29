
const mongoose = require("mongoose");

const learningProgressSchema = new mongoose.Schema(
  {
    learningPath: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningPath",
      required: true,
      unique: true,
    },

    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    completedTopics: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "LearningPathTopic",
      },
    ],

    percentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

learningProgressSchema.index({ learner: 1 });

module.exports = mongoose.model(
  "LearningProgress",
  learningProgressSchema
);
