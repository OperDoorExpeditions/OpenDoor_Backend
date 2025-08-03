import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, unique: true },
    name: { type: String },
    phone: { type: String, required: true, unique: true },
    email: { type: String,   lowercase: true },
    location: { type: String },
    avatar: { type: String },
    status: { type: String, enum: ["Active", "Inactive", "Pending"], default: "Pending" },
    notes: { type: String },
    tags: [{ type: String }],
    bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }],
    totalBookings: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpiresAt: { type: Date },
    verificationId: { type: String },
    createdBy: { type: String, enum: ["Admin", "Self"], default: "Self" },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Package' }]
  },
  { timestamps: true }
);

// ✅ Remove duplicate index, unique already exists
// customerSchema.index({ phone: 1 }, { unique: true });

const Customer = mongoose.model("Customer", customerSchema);
export default Customer;
