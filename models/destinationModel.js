const mongoose = require("mongoose");

const DestinationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true }, // Destination Name (e.g., Manali, Goa)
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true }, // Linked Category
  region: { type: mongoose.Schema.Types.ObjectId, ref: "Region", required: true }, // Linked Region
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Destination", DestinationSchema);
