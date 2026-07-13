import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

async function run() {
  const m = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library");
  try {
    await m.connection.db.collection('reservations').dropIndex('bookId_1_userId_1_status_1');
    console.log('Dropped old index');
  } catch(e) {
    console.log('Index not found or error', e.message);
  }
  process.exit(0);
}
run();
