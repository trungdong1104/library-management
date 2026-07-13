import mongoose from "mongoose";

const borrowSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    borrowDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date },
    status: {
      type: String,
      enum: ["borrowed", "returned", "overdue"],
      default: "borrowed",
    },
    deliveryMethod: {
      type: String,
      enum: ["pickup", "delivery"],
      default: "pickup",
    },
    deliveryAddress: {
      type: String,
    },
    deliveryPhone: {
      type: String,
    },
    deliveryStatus: {
      type: String,
      enum: ["pending", "delivering", "delivered", "returning", "returned"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Borrow", borrowSchema);
