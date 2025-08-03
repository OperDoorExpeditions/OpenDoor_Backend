import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    discount: {
      type: String,
      required: true
    },
    minBooking: {
      type: String,
      required: true
    },
    validFor: {
      type: String,
      required: true,
      trim: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ["Active", "Scheduled", "Expired"],
      default: "Scheduled"
    },
    redemptions: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    totalUses: {
      type: Number,
      default: 0
    },
    maxUses: {
      type: Number,
      default: null // null means unlimited uses
    },
    description: {
      type: String,
      trim: true
    },
    termsAndConditions: {
      type: [String],
      default: []
    },
    // Reference to Package
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: false // Optional field
    }
  },
  { timestamps: true }
);

// Add indexes for better query performance
offerSchema.index({ code: 1 });
offerSchema.index({ status: 1 });
offerSchema.index({ startDate: 1, endDate: 1 });

// Pre-save middleware to update status based on dates
offerSchema.pre('save', function(next) {
  const now = new Date();
  if (now >= this.startDate && now <= this.endDate) {
    this.status = "Active";
  } else if (now > this.endDate) {
    this.status = "Expired";
  }
  next();
});

const Offer = mongoose.model("Offer", offerSchema);
export default Offer;