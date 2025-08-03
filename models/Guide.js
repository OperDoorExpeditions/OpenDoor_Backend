import mongoose from "mongoose";

const guideSchema = new mongoose.Schema(
  {
    guideId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    avatar: { type: String },
    initials: { type: String },
    specialization: [{ type: String }],
    experience: { type: String },
    languages: [{ type: String }],
    status: { 
      type: String, 
      enum: ["Active", "Inactive", "On Leave"], 
      default: "Active" 
    },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    totalRatings: { type: Number, default: 0 },
    totalBookings: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    notes: { type: String },
    tags: [{ type: String }],
    assignedPackages: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package"
    }]
  },
  { timestamps: true }
);

const Guide = mongoose.model("Guide", guideSchema);
export default Guide; 