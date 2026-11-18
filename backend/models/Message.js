
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    messageType: {
      type: String,
      enum: ["text", "image", "file", "video", "link"],
      default: "text",
      required: true,
    },

    content: {
      type: String,
      trim: true,
      default: "",
    },

    attachment: {
      fileName: {
        type: String,
        default: null,
      },
      fileUrl: {
        type: String,
        default: null,
      },
      fileSize: {
        type: Number,
        default: null,
      },
      mimeType: {
        type: String,
        default: null,
      },
    },

    linkUrl: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);
