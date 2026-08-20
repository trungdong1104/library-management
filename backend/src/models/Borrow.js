import mongoose from "mongoose";

const borrowSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    books: [
      {
        bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
        quantity: { type: Number, required: true, default: 1 },
      }
    ],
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
    estimatedDeliveryDate: { type: Date },
    trackingTimeline: [
      {
        status: { type: String },
        message: { type: String },
        timestamp: { type: Date, default: Date.now },
      }
    ],
    shippingFee: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['cod', 'momo', 'bank'], default: 'cod' },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    orderCode: { type: Number, unique: true, sparse: true },
    returnShippingFee: { type: Number, default: 0 },
    returnPaymentMethod: { type: String, enum: ['cod', 'momo', 'bank'] },
    returnPaymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model("Borrow", borrowSchema);
