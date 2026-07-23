import mongoose from "mongoose";
import dotenv from "dotenv";
import Borrow from "./src/models/Borrow.js";

dotenv.config();

const clearData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Borrow.deleteMany();
    console.log("Data in Borrow collection cleared!");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

clearData();
