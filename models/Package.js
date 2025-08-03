import mongoose from "mongoose";
import slugify from "slugify";

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    overview: { type: String, required: true },
    duration: { type: String, required: true },
    originalPrice: { type: String, required: true },
    offerPrice: { type: String },
    advancePayment: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    region: { type: String },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    coupons: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon"
    }],
    
    inclusions: { type: [String], default: [] },
    exclusions: { type: [String], default: [] },
    itinerary: [
      {
        day: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true }
      }
    ],
    maxParticipants: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    startDate: { type: String },
    endDate: { type: String },
    howToReach: { type: [String], default: [] },
    fitnessRequired: { type: [String], default: [] },
    cancellationPolicy: { type: [String], default: [] },

    whatToCarry: [{ item: { type: String, required: true } }],
    trekInfo: [{
      title: { type: String, required: true },
      value: { type: String, required: true }
    }],
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor" },
    tripType: { type: String, enum: ["Bike", "Trek", "Backpack", "4x4"] },
    batchDates: [{
      startDate: { type: String, required: true },
      endDate: { type: String, required: true },
      price: { type: String, required: true }, // B2B rate per person for this batch
      availability: { type: Boolean, default: true },
      seatsAvailable: { type: Number },
    }],
    additionalServices: [{
      name: { type: String, required: true },
      description: { type: String },
      price: { type: String, required: true },
      isOptional: { type: Boolean, default: true }
    }],
    faq: [{
      question: { type: String, required: true },
      answer: { type: String, required: true }
    }],
    images: {
      cardImage: { type: String },
      trekMap: { type: String },
      gallery: { type: [String], default: [] }
    },  
    pdf: { type: [String], default: [] },
    assignedGuides: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guide"
    }],

    // Analytics & labels
    views: { type: Number, default: 0 },
    bookingsCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    tags: [{ type: String }],
    isNew: { type: Boolean, default: false },
    standoutReason: { type: String },

    // 🔥 Trending & Related
    isTrending: { type: Boolean, default: false },
    trendingScore: { type: Number, default: 0 },
    moreLikeThis: [{ type: mongoose.Schema.Types.ObjectId, ref: "Package" }],
    season: { type: String }, // e.g. "Summer", "Monsoon", "Winter"
    labels: [{ type: String }] // e.g. ["All Girls Trip", "Weekend Escape"]
  },
  { timestamps: true }
);

// Slug generation
packageSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, {
      lower: true,
      strict: true,
      locale: 'en'
    });
  }
  next();
});

packageSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update && update.name) {
    update.slug = slugify(update.name, {
      lower: true,
      strict: true,
      locale: 'en'
    });
  }
  next();
});

// Indexes
packageSchema.index({ slug: 1 });
packageSchema.index({ category: 1 });
packageSchema.index({ isActive: 1 });
packageSchema.index({ isFeatured: 1 });
packageSchema.index({ isTrending: 1 });
packageSchema.index({ trendingScore: -1 });

const Package = mongoose.model("Package", packageSchema);
export default Package;
