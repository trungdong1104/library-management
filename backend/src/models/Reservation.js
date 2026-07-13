import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "notified", "cancelled", "fulfilled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// A user can only have one active pending reservation per book
reservationSchema.index(
  { bookId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

export default mongoose.model("Reservation", reservationSchema);
