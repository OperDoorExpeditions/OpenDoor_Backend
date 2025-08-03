const mongoose = require('mongoose');

const InquirySchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  mobileNo: { type: String, required: true },
  packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  numOfTravellers: { type: Number, required: true },
  remark: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Inquiry', InquirySchema);
