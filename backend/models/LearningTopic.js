
const mongoose = require("mongoose");

const learningTopicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    prerequisites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "LearningTopic",
      },
    ],

    resources: [
      {
        title: {
          type: String,
          trim: true,
        },
        url: {
          type: String,
          trim: true,
        },
        type: {
          type: String,
          enum: ["Video", "Article", "Documentation", "Other"],
          default: "Other",
        },
      },
    ],

    estimatedHours: {
      type: Number,
      min: 0,
      default: 2,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

learningTopicSchema.index({ category: 1, isActive: 1 });
learningTopicSchema.index({ title: 1, category: 1 }, { unique: true });

module.exports = mongoose.model("LearningTopic", learningTopicSchema);
