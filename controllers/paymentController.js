import Razorpay from 'razorpay';
import Booking from '../models/Booking.js';
import crypto from 'crypto';
import { generateAndUploadInvoice, sendInvoiceEmail } from './invoiceController.js';

// Log Razorpay config for debugging
console.log('Razorpay Key ID:', process.env.RAZORPAY_KEY_ID);
console.log('Razorpay Key Secret Loaded:', !!process.env.RAZORPAY_KEY_SECRET);

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * @desc Create a new payment order
 * @desc Create a new payment order (accepts all options from frontend)
 * @route POST /api/payments/create-order
 */
export const createOrder = async (req, res) => {
  console.log('Payment Gateway: /create-order endpoint hit');
  try {
    const { amount, currency = "INR", receipt, notes, ...rest } = req.body;

    // Validate amount is integer paise
    if (!Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be integer paise (e.g., 1049900 for ₹10,499)' });
    }

    // Prepare Razorpay order options
    const options = {
      amount, // already in paise from frontend
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
      ...rest
    };

    const order = await razorpay.orders.create(options);
    console.log('Razorpay order created successfully:', order);

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        notes: order.notes,
        status: order.status
      }
    });

  } catch (err) {
    console.error('Error creating order (Payment Gateway Integration):', err);
    res.status(500).json({ success: false, message: err.message || 'Error creating order' });
  }
};

/**
 * @desc Validate payment signature and update booking status
 * @route POST /api/payments/verify
 */
export const validatePayment = async (req, res) => {
  console.log('Payment validation request received:', req.body);
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;
  
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
    console.error('Missing required fields:', { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId });
    return res.status(400).json({ 
      success: false, 
      message: 'Missing required fields for payment validation' 
    });
  }

  const sha = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
  sha.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const digest = sha.digest('hex');
  
  if (digest !== razorpay_signature) {
    console.error('Invalid payment signature');
    return res.status(400).json({ 
      success: false, 
      message: 'Transaction is not legitimate!' 
    });
  }

  // Update booking payment status and booking status
  try {
    console.log('Updating booking:', bookingId);
    const booking = await Booking.findOneAndUpdate(
      { bookingId },
      {
        paymentStatus: 'Paid',
        status: 'Confirmed', // Update booking status to Confirmed
        paymentId: razorpay_payment_id,
        paymentDetails: {
          orderId: razorpay_order_id,
          paymentDate: new Date(),
          paymentMethod: 'Online'
        }
      },
      { new: true } // Return the updated document
    );

    if (!booking) {
      console.error('Booking not found:', bookingId);
      return res.status(404).json({ 
        success: false, 
        message: 'Booking not found' 
      });
    }

    // Automatically generate invoice after payment is confirmed
    try {
      console.log('Starting invoice generation for booking:', bookingId);
      const url = await generateAndUploadInvoice(bookingId);
      console.log('Invoice generated, now sending email...');
      await sendInvoiceEmail(bookingId, url);
      console.log('Email send function completed.');
    } catch (err) {
      console.error('Invoice generation or email sending failed:', err);
      // Do not block payment success if invoice fails
    }

    console.log('Booking updated successfully:', booking);
    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        booking: booking
      }
    });
  } catch (err) {
    console.error('Error updating booking:', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Payment validated but failed to update booking.',
      error: err.message 
    });
  }
};

/**
 * @desc Get payment details for a booking
 * @route GET /api/payments/booking/:bookingId
 */
export const getPaymentDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        paymentStatus: booking.paymentStatus,
        paymentId: booking.paymentId,
        paymentDetails: booking.paymentDetails,
        status: booking.status // Include booking status in response
      }
    });
  } catch (error) {
    console.error('Error getting payment details:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
