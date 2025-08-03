import mongoose from 'mongoose';

const paymentRequestSchema = new mongoose.Schema({
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'paid'],
    default: 'pending'
  },
  type: {
    type: String,
    enum: ['vendor_to_admin', 'admin_to_vendor'],
    required: true
  },
  adminNotes: {
    type: String
  },
  paymentMethod: {
    type: String,
    enum: ['bank_transfer', 'upi', 'cash', 'cheque'],
    default: 'bank_transfer'
  },
  transactionId: {
    type: String
  },
  processedAt: {
    type: Date
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }
}, {
  timestamps: true
});

// Index for efficient queries
paymentRequestSchema.index({ vendor: 1, status: 1 });
paymentRequestSchema.index({ booking: 1 });
paymentRequestSchema.index({ createdAt: -1 });

const PaymentRequest = mongoose.model('PaymentRequest', paymentRequestSchema);
export default PaymentRequest; 