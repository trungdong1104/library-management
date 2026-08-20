import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library')
  .then(async () => {
    await mongoose.connection.collection('orders').deleteMany({});
    console.log('Orders cleared');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
