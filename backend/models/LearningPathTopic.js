
const mongoose = require("mongoose");

const learningPathTopicSchema = new mongoose.Schema(
  {
    learningPath: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningPath",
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

    order: {
      type: Number,
      required: true,
      min: 1,
    },

    prerequisites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "LearningPathTopic",
      },
    ],

    resources: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },

        url: {
          type: String,
          required: true,
          trim: true,
        },

        type: {
          type: String,
          enum: ["PDF", "Video", "Article", "Documentation", "Other"],
          default: "Other",
        },
      },
    ],
  },
  { timestamps: true }
);

learningPathTopicSchema.index({ learningPath: 1, order: 1 });

module.exports = mongoose.model(
  "LearningPathTopic",
  learningPathTopicSchema
);
