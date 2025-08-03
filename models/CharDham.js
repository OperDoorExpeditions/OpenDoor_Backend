import mongoose from 'mongoose';

const charDhamSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    overview: { type: String, required: true },
    cardImage: { type: String, required: true },
    gallery: [{ type: String }],
    pdfFiles: [{ type: String }],
    duration: { type: String, required: true },
    maxAltitude: { type: String, required: true },
    bestTime: { type: String, required: true },
    status: { 
      type: String, 
      enum: ['Active', 'Draft', 'Scheduled', 'Completed'], 
      default: 'Draft' 
    },
    pricing: {
      offerPrice: { type: Number, required: true },
      originalPrice: { type: Number, required: true },
      bookingPrice: { type: Number, required: true }
    },
    packageInfo: {
      title: { type: String, required: true },
      data: { type: Map, of: String, default: {} }
    },
    inclusions: [{ type: String }],
    exclusions: [{ type: String }],
    whatToCarry: [{ type: String }],
    fitnessRequired: [{ type: String }],
    additionalServices: [{ type: String }],
    itinerary: [
      {
        day: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        image: { type: String }
      }
    ],
    templeInfo: [
      {
        name: { type: String, required: true },
        altitude: { type: String, required: true },
        deity: { type: String, required: true },
        significance: { type: String, required: true },
        timings: { type: String, required: true },
        specialInstructions: { type: String, required: true }
      }
    ],
    availableBatches: [
      {
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        price: { type: Number, required: true },
        availability: { type: Boolean, default: true }
      }
    ],
    extraInfo: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true }
      }
    ]
  },
  { timestamps: true }
);

// Indexes for faster queries
charDhamSchema.index({ title: 1 });
charDhamSchema.index({ status: 1 });
charDhamSchema.index({ 'pricing.offerPrice': 1 });
charDhamSchema.index({ 'availableBatches.startDate': 1 });

const CharDham = mongoose.model('CharDham', charDhamSchema);

export default CharDham;
