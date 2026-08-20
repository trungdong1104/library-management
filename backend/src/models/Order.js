import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    guestName: { type: String },
    guestEmail: { type: String },
    items: [
      {
        bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
        quantity: { type: Number, required: true, default: 1 },
      }
    ],
    totalPrice: { type: Number, required: true },
    deliveryAddress: { type: String, required: true },
    deliveryPhone: { type: String },
    paymentMethod: { type: String, default: "COD" },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    orderCode: { type: Number, unique: true, sparse: true },
    status: {
      type: String,
      enum: ["pending", "processing", "delivering", "completed", "cancelled"],
      default: "pending",
    },
    trackingTimeline: [
      {
        status: { type: String },
        message: { type: String },
        timestamp: { type: Date, default: Date.now },
      }
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
