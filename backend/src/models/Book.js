import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, unique: true, sparse: true },
    category: { type: String },
    description: { type: String },
    coverImage: { type: String },
    totalCopies: { type: Number, required: true, default: 1 },
    availableCopies: { type: Number, required: true, default: 1 },
    publishedYear: { type: Number },
    publisher: { type: String },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    price: { type: Number, default: 0 }, // 0 means not for sale
  },
  { timestamps: true }
);

export default mongoose.model("Book", bookSchema);
