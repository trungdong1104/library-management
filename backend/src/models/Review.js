import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// Ensure a user can only review a specific book once
reviewSchema.index({ bookId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
