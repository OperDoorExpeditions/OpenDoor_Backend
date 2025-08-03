const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // 🔹 User who wrote the review
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true }, // 🔹 Related booking
  rating: { type: Number, required: true, min: 1, max: 5 }, // ⭐ 1-5 rating
  comment: { type: String, required: true }, // 💬 Review text
  createdAt: { type: Date, default: Date.now } // ⏳ Timestamp
});

module.exports = mongoose.model("Review", ReviewSchema);
