import mongoose from "mongoose";

const adSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    mediaUrl: {
      type: String,
      required: true
    },
    mediaType: {
      type: String,
      enum: ["image", "video"],
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    views: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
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

const Ad = mongoose.model("Ad", adSchema);
export default Ad;