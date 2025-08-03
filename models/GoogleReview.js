import mongoose from "mongoose";

const GoogleReviewSchema = new mongoose.Schema({
  review_id: { type: String, unique: true },
  author_name: String,
  profile_photo_url: String,
  rating: Number,
  text: String,
  time: Number, // Unix timestamp
  relative_time_description: String,
  language: String,
  original_language: String,
  translated: Boolean,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("GoogleReview", GoogleReviewSchema); 