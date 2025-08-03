import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
import { fetchAndSaveGoogleReviews } from '../controllers/packageController.js';

const MONGO_URI = process.env.MONGO_URI;

const run = async () => {
  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');
    const count = await fetchAndSaveGoogleReviews();
    console.log(`Fetched and saved ${count} Google reviews.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error fetching/saving Google reviews:', err);
    process.exit(1);
  }
};

run(); 