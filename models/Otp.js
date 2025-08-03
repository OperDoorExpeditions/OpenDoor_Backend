const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  phone: { type: String, sparse: true }, // Optional (For phone-based OTP)
  email: { type: String, sparse: true }, // Optional (For email-based OTP)
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true }
});

module.exports = mongoose.model("Otp", otpSchema);
