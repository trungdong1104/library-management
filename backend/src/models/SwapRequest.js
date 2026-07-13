import mongoose from "mongoose";

const swapRequestSchema = new mongoose.Schema(
  {
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    requestedBookId: { type: mongoose.Schema.Types.ObjectId, ref: "SwapBook", required: true },
    offeredBookId: { type: mongoose.Schema.Types.ObjectId, ref: "SwapBook", required: true },
    
    deliveryAddressRequester: { type: String, required: true },
    deliveryPhoneRequester: { type: String, required: true },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "delivering", "completed"],
      default: "pending",
    }
  },
  { timestamps: true }
);

export default mongoose.model("SwapRequest", swapRequestSchema);
