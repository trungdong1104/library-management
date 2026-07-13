import mongoose from "mongoose";

const swapBookSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    condition: { 
      type: String, 
      enum: ["Mới", "Tốt", "Cũ"],
      default: "Tốt"
    },
    description: { type: String },
    coverImage: { type: String }, // Can be a URL
    status: {
      type: String,
      enum: ["available", "swapping", "swapped"],
      default: "available",
    }
  },
  { timestamps: true }
);

export default mongoose.model("SwapBook", swapBookSchema);
