
const mongoose = require("mongoose");

const connectionSchema = new mongoose.Schema(
  {
    // Student who sends the request
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Student who receives the request
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      validate: {
        validator: function (value) {
          return value.toString() !== this.requester.toString();
        },
        message: "You cannot send a connection request to yourself.",
      },
    },

    // Connection request status
    status: {
      type: String,
      enum: ["pending", "accepted"],
      default: "pending",
      required: true,
    },

    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate requests in the same direction
connectionSchema.index(
  { requester: 1, recipient: 1 },
  { unique: true }
);

// Useful indexes for incoming and outgoing request queries
connectionSchema.index({ recipient: 1, status: 1 });
connectionSchema.index({ requester: 1, status: 1 });

module.exports = mongoose.model("Connection", connectionSchema);
