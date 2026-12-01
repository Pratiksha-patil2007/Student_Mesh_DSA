
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },

    profilePicture: {
      type: String,
      default: "",
    },

    college: {
      type: String,
      default: "",
    },
phone: {
  type: String,
  default: "",
},

department: {
  type: String,
  default: "",
},

course: {
  type: String,
  default: "",
},

academicYear: {
  type: String,
  default: "",
},

bio: {
  type: String,
  default: "",
},

location: {
  type: String,
  default: "",
},
    knownSkills: [
      {
        type: String,
      },
    ],

    learningGoals: [
      {
        type: String,
      },
    ],

    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
