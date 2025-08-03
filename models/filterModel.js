const mongoose = require("mongoose");

const FilterSchema = new mongoose.Schema({
  budgetRange: { type: String, enum: ["Low", "Mid", "High"], required: true }, // Budget Range
  duration: { type: Number, required: true }, // Duration in Days
  activities: [{ type: String, trim: true }], // Activities (e.g., Trekking, Scuba Diving)
  destination: { type: mongoose.Schema.Types.ObjectId, ref: "Destination", required: true }, // Linked Destination
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Filter", FilterSchema);
