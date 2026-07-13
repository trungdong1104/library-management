import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Reservation from "./src/models/Reservation.js";
import Book from "./src/models/Book.js";
import Notification from "./src/models/Notification.js";

async function run() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library");
  try {
    const pendingReservations = await Reservation.find({ status: "pending" });
    for (const res of pendingReservations) {
      const book = await Book.findById(res.bookId);
      if (book && book.availableCopies > 0) {
        res.status = "notified";
        await res.save();
        await Notification.create({
          userId: res.userId,
          message: `Tin vui! Sách "${book.title}" bạn đặt trước đã có sẵn tại thư viện.`,
          link: `/books/${book._id}`,
        });
        console.log(`Fixed reservation ${res._id} and sent notification to user ${res.userId}`);
      }
    }
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
}
run();
