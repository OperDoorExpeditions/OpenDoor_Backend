const mongoose = require("mongoose");

const RegionSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true }, // Region Name (e.g., North India, South India)
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Region", RegionSchema);

