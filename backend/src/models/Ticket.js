import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    replyMessage: {
      type: String,
      default: null,
    },
    createdByAdmin: {
      type: Boolean,
      default: false,
    },
    replies: [
      {
        senderRole: { type: String, enum: ["user", "admin"] },
        message: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      }
    ],
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Ticket", ticketSchema);
