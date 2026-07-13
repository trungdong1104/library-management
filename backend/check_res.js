import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Reservation from "./src/models/Reservation.js";

async function run() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library");
  const count = await Reservation.countDocuments();
  const all = await Reservation.find();
  console.log("Count:", count);
  console.log("All:", all);
  process.exit(0);
}
run();
