import Admin from "../models/Admin.js";
import jwt from "jsonwebtoken";
import PaymentRequest from "../models/PaymentRequest.js";
import Notification from "../models/Notification.js";
import Package from "../models/Package.js";
import Booking from "../models/Booking.js";
import Vendor from "../models/Vendor.js";
import { io } from "../socket";

// JWT Token Generate Function
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// Admin Login
export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email });

    if (admin && (await admin.matchPassword(password))) {
      res.json({
        _id: admin._id,
        email: admin.email,
        token: generateToken(admin._id),
      });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Admin Register (Optional)
export const registerAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const adminExists = await Admin.findOne({ email });
    if (adminExists) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    const admin = await Admin.create({ email, password });

    if (admin) {
      res.status(201).json({
        _id: admin._id,
        email: admin.email,
        token: generateToken(admin._id),
      });
    } else {
      res.status(400).json({ message: "Invalid admin data" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get All Payment Requests
export const getAllPaymentRequests = async (req, res) => {
  try {
    const paymentRequests = await PaymentRequest.find()
      .populate('vendor', 'name company email')
      .populate('booking', 'package customer')
      .populate('processedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: paymentRequests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payment requests', error: error.message });
  }
};

// Process Payment Request (Approve/Reject)
export const processPaymentRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, adminNotes, paymentMethod, transactionId } = req.body;
    const adminId = req.user.id;

    const paymentRequest = await PaymentRequest.findById(requestId);
    if (!paymentRequest) {
      return res.status(404).json({ success: false, message: 'Payment request not found' });
    }

    // Update payment request
    paymentRequest.status = status;
    paymentRequest.adminNotes = adminNotes;
    paymentRequest.paymentMethod = paymentMethod;
    paymentRequest.transactionId = transactionId;
    paymentRequest.processedAt = new Date();
    paymentRequest.processedBy = adminId;

    await paymentRequest.save();

    // Send real-time notification to vendor
    const vendorNotification = new Notification({
      recipient: paymentRequest.vendor,
      recipientType: 'vendor',
      type: 'payment_request_processed',
      title: 'Payment Request Processed',
      message: `Your payment request of ₹${paymentRequest.amount} has been ${status}`,
      data: { paymentRequestId: paymentRequest._id, status }
    });
    await vendorNotification.save();

    // Emit real-time notification
    io.to(`vendor_${paymentRequest.vendor}`).emit('notification', {
      type: 'payment_request_processed',
      title: 'Payment Request Processed',
      message: `Your payment request of ₹${paymentRequest.amount} has been ${status}`
    });

    res.status(200).json({ success: true, message: 'Payment request processed successfully', data: paymentRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process payment request', error: error.message });
  }
};

// Request Payment from Vendor (Admin to Vendor)
export const requestPaymentFromVendor = async (req, res) => {
  try {
    const { vendorId, bookingId, amount, reason } = req.body;
    const adminId = req.user.id;

    // Create payment request from admin to vendor
    const paymentRequest = new PaymentRequest({
      vendor: vendorId,
      booking: bookingId,
      amount,
      reason,
      status: 'pending',
      type: 'admin_to_vendor'
    });

    await paymentRequest.save();

    // Send real-time notification to vendor
    const vendorNotification = new Notification({
      recipient: vendorId,
      recipientType: 'vendor',
      type: 'payment_request_received',
      title: 'Payment Request Received',
      message: `Admin has requested payment of ₹${amount}`,
      data: { paymentRequestId: paymentRequest._id, bookingId, amount }
    });
    await vendorNotification.save();

    // Emit real-time notification
    io.to(`vendor_${vendorId}`).emit('notification', {
      type: 'payment_request_received',
      title: 'Payment Request Received',
      message: `Admin has requested payment of ₹${amount}`
    });

    res.status(201).json({ success: true, message: 'Payment request sent to vendor', data: paymentRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send payment request', error: error.message });
  }
};

// Get Vendor Analytics
export const getVendorAnalytics = async (req, res) => {
  try {
    const { vendorId } = req.params;

    // Get vendor's packages
    const packages = await Package.find({ vendor: vendorId });
    const packageIds = packages.map(pkg => pkg._id);

    // Get bookings for vendor's packages
    const bookings = await Booking.find({ package: { $in: packageIds } });

    // Calculate analytics
    const totalPackages = packages.length;
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
    const activeBookings = bookings.filter(booking => booking.status === 'confirmed').length;

    // Get payment requests
    const paymentRequests = await PaymentRequest.find({ vendor: vendorId });
    const pendingPayments = paymentRequests.filter(req => req.status === 'pending');
    const totalPendingAmount = pendingPayments.reduce((sum, req) => sum + req.amount, 0);

    res.status(200).json({
      success: true,
      data: {
        totalPackages,
        totalBookings,
        totalRevenue,
        activeBookings,
        pendingPayments: pendingPayments.length,
        totalPendingAmount,
        recentBookings: bookings.slice(0, 5),
        recentPaymentRequests: paymentRequests.slice(0, 5)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch vendor analytics', error: error.message });
  }
};

// Get All Vendors with Analytics
export const getAllVendorsWithAnalytics = async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ createdAt: -1 });
    
    const vendorsWithAnalytics = await Promise.all(
      vendors.map(async (vendor) => {
        const packages = await Package.find({ vendor: vendor._id });
        const packageIds = packages.map(pkg => pkg._id);
        const bookings = await Booking.find({ package: { $in: packageIds } });
        const paymentRequests = await PaymentRequest.find({ vendor: vendor._id });

        return {
          ...vendor.toObject(),
          analytics: {
            totalPackages: packages.length,
            totalBookings: bookings.length,
            totalRevenue: bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0),
            pendingPayments: paymentRequests.filter(req => req.status === 'pending').length
          }
        };
      })
    );

    res.status(200).json({ success: true, data: vendorsWithAnalytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch vendors with analytics', error: error.message });
  }
};
