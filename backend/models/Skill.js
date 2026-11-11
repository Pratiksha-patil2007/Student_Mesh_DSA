
const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    skillName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    proficiency: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent the same student from adding a skill twice.
skillSchema.index(
  { student: 1, skillName: 1 },
  { unique: true }
);

module.exports = mongoose.model("Skill", skillSchema);
