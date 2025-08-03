import mongoose from "mongoose";
import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import cloudinary from '../config/cloudinary.js';

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: false },
    bookedBy: {
      type: String,
      enum: ["Self", "Admin", "Ravi Sir", "Kuldeep Sir"],
      required: true,
      default: "Self",
    },
    bookingDate: { type: Date, default: Date.now },
    travelDate: { type: Date, required: true },
    amount: { type: Number, required: true, min: 1 },
    advance: { 
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: function(v) {
          return v <= this.amount;
        },
        message: 'Advance amount cannot be greater than total amount'
      }
    },
    participants: { type: Number, required: true },
    status: { 
      type: String, 
      enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
      default: "Pending"
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending"
    },
    paymentId: { type: String },
    paymentDetails: {
      orderId: String,
      paymentDate: Date,
      paymentMethod: String
    },
    invoiceUrl: { type: String },
    customPackage: {
      name: { type: String },
      description: { type: String },
      overview: { type: String },
      duration: { type: String },
      originalPrice: { type: String },
      offerPrice: { type: String },
      advancePayment: { type: String },
      location: { type: String },
      isActive: { type: Boolean, default: true }
    },
    addons: [
      {
        name: { type: String },
        price: { type: Number },
        quantity: { type: Number },
        total: { type: Number }
      }
    ],
    expenses: [
      {
        type: { type: String, required: true },
        description: { type: String },
        amount: { type: Number, required: true },
        date: { type: Date, default: Date.now }
      }
    ],
    payments: [
      {
        amount: Number,
        method: String,
        collectedBy: String,
        notes: String,
        date: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// Create temp directory if it doesn't exist
const tempDir = path.join(process.cwd(), 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Pre-save middleware to generate and upload invoice when booking is confirmed
bookingSchema.pre('save', async function(next) {
  try {
    // Generate invoice if new booking or if status/paymentStatus are modified, and both are correct
    if (
      ((this.isModified('status') || this.isModified('paymentStatus')) || this.isNew) &&
      this.status === "Confirmed" &&
      this.paymentStatus === "Paid"
    ) {
      console.log('Starting invoice generation for booking:', this.bookingId);
      
      // Create temp directory if it doesn't exist
      const tempDir = path.join(process.cwd(), 'temp');
      if (!fs.existsSync(tempDir)) {
        console.log('Creating temp directory');
        fs.mkdirSync(tempDir, { recursive: true });
      }
      
      // Create PDF
      const doc = new PDFDocument();
      const invoicePath = path.join(tempDir, `invoice-${this.bookingId}.pdf`);
      console.log('Invoice path:', invoicePath);
      
      // Create write stream
      const writeStream = fs.createWriteStream(invoicePath);
      doc.pipe(writeStream);
      
      // Add content to PDF
      doc.fontSize(25).text('Trippy India - Booking Invoice', { align: 'center' });
      doc.moveDown();
      
      // Add company details
      doc.fontSize(12).text('Trippy India', { align: 'center' });
      doc.text('Your Adventure Partner', { align: 'center' });
      doc.moveDown();
      
      // Add booking details
      doc.fontSize(14).text('Booking Details', { underline: true });
      doc.fontSize(12);
      doc.text(`Booking ID: ${this.bookingId}`);
      doc.text(`Date: ${this.bookingDate.toLocaleDateString()}`);
      doc.text(`Travel Date: ${this.travelDate.toLocaleDateString()}`);
      doc.text(`Amount: ₹${this.amount}`);
      doc.text(`Advance Paid: ₹${this.advance}`);
      doc.text(`Participants: ${this.participants}`);
      doc.text(`Booked By: ${this.bookedBy}`);
      doc.moveDown();
      
      // Add package details if available
      if (this.package) {
        const Package = mongoose.model('Package');
        const packageDetails = await Package.findById(this.package);
        if (packageDetails) {
          doc.fontSize(14).text('Package Details', { underline: true });
          doc.fontSize(12);
          doc.text(`Name: ${packageDetails.name}`);
          doc.text(`Location: ${packageDetails.location}`);
          doc.text(`Duration: ${packageDetails.duration}`);
          doc.moveDown();
        }
      }
      
      // Add customer details
      const Customer = mongoose.model('Customer');
      const customerDetails = await Customer.findById(this.customer);
      if (customerDetails) {
        doc.fontSize(14).text('Customer Details', { underline: true });
        doc.fontSize(12);
        doc.text(`Name: ${customerDetails.name}`);
        doc.text(`Phone: ${customerDetails.phone}`);
        if (customerDetails.email) doc.text(`Email: ${customerDetails.email}`);
        if (customerDetails.location) doc.text(`Location: ${customerDetails.location}`);
        doc.moveDown();
      }
      
      // Add payment details
      doc.fontSize(14).text('Payment Details', { underline: true });
      doc.fontSize(12);
      doc.text(`Payment ID: ${this.paymentId}`);
      doc.text(`Payment Method: ${this.paymentDetails.paymentMethod}`);
      doc.text(`Payment Date: ${this.paymentDetails.paymentDate.toLocaleDateString()}`);
      doc.moveDown();
      
      // Add footer
      doc.fontSize(10).text('Thank you for choosing Trippy India!', { align: 'center' });
      doc.text('For any queries, please contact us at support@trippyindia.com', { align: 'center' });
      
      // Finalize PDF
      doc.end();
      
      // Wait for PDF to be written
      await new Promise((resolve, reject) => {
        writeStream.on('finish', () => {
          console.log('PDF generated successfully at:', invoicePath);
          resolve();
        });
        writeStream.on('error', (error) => {
          console.error('Error writing PDF:', error);
          reject(error);
        });
      });
      
      // Upload to Cloudinary with specific options for PDF
      console.log('Uploading invoice to Cloudinary...');
      const result = await cloudinary.uploader.upload(invoicePath, {
        folder: 'trippy-invoices',
        resource_type: 'raw',
        public_id: `invoice-${this.bookingId}`,
        format: 'pdf',
        cloud_name: "dwy4ywisc",
        api_key: "538155951647634",
        api_secret: "-m8cQ3s-SKKlMdgXCcEY2ZZQYjQ"
      });
      
      console.log('Invoice uploaded to Cloudinary:', result.secure_url);
      
      // Save invoice URL
      this.invoiceUrl = result.secure_url;
      
      // Clean up temporary file
      fs.unlinkSync(invoicePath);
      console.log('Temporary file cleaned up');
    }
    next();
  } catch (error) {
    console.error('Error generating invoice:', error);
    next(error);
  }
});

bookingSchema.index({ customer: 1 });

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
