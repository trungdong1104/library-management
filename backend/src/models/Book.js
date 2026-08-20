import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, unique: true, sparse: true },
    category: { type: String },
    description: { type: String },
    coverImage: { type: String },
    additionalImages: [{ type: String }],
    totalCopies: { type: Number, required: true, default: 1 },
    availableCopies: { type: Number, required: true, default: 1 },
    publishedYear: { type: Number },
    publisher: { type: String },
    restockDate: { type: Date },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    price: { type: Number, default: 0 }, // 0 means not for sale
    isFlashSale: { type: Boolean, default: false },
    discountPercent: { type: Number, default: 0 },
    flashSaleSold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Book", bookSchema);
