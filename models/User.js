const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  firstName: { type: String },
  lastName: { type: String },
  phone: { type: String, required: true, unique: true },
  email: { type: String, unique: true },
  profilePicture: { type: String },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Booking" }],
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
});

module.exports = mongoose.model("User", UserSchema);

