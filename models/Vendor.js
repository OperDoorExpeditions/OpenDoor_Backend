import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  company: { type: String },
  address: { type: String },
  password: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  b2bRateCard: { type: String }, // URL or file reference for B2B rate card PDF
  documents: [{
    type: { type: String }, // e.g., 'itinerary', 'inclusions', etc.
    url: { type: String }
  }],
  notifications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Notification' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Vendor = mongoose.model('Vendor', vendorSchema);
export default Vendor;