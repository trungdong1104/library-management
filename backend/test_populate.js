import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Reservation from "./src/models/Reservation.js";
import Book from "./src/models/Book.js";
import User from "./src/models/User.js";

async function run() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library");
  try {
    const reservations = await Reservation.find()
      .populate("bookId", "title coverImage availableCopies")
      .populate("userId", "name email")
      .sort("-createdAt");
    console.log("Populated:", JSON.stringify(reservations, null, 2));
  } catch (err) {
    console.error("Error populating:", err);
  }
  process.exit(0);
}
run();
