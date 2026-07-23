import mongoose from "mongoose";

const returnRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    borrowId: { type: mongoose.Schema.Types.ObjectId, ref: "Borrow", required: true },
    listBooks: [
      {
        bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
        quantity: { type: Number, required: true },
      },
    ],
    address: { type: String, required: true },
    phone: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "picking", "completed"],
      default: "pending",
    },
    fee: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "bank"],
      default: "cash",
    },
  },
  { timestamps: true }
);

export default mongoose.model("ReturnRequest", returnRequestSchema);
