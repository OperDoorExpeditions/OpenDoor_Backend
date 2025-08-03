import express from "express";
import {
  sendRegistrationOTP,
  verifyOTPAndRegister,
  updateCustomerProfile,
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  sendLoginOTP,
  verifyLoginOTP,
  getCustomerProfile,
  getPaymentsForCustomer,
  getWishlistForCustomer
} from "../controllers/customerController.js";

import { uploadImage } from "../middlewares/upload.js";
import { protect } from "../middleware/authMiddleware.js";
import { getInvoiceUrl } from '../controllers/invoiceController.js';

const router = express.Router();

// 🔓 Public routes
router.post("/send-otp", sendRegistrationOTP);
router.post("/verify-otp", verifyOTPAndRegister);
router.post("/login/send-otp", sendLoginOTP);
router.post("/login/verify-otp", verifyLoginOTP);

// 👤 Customer protected routes
router.get("/profile/:id", protect, getCustomerProfile);
router.put("/profile/:id", uploadImage.single('avatar'), updateCustomerProfile);
router.get("/:customerId/payments", protect, getPaymentsForCustomer);
router.get("/:customerId/wishlist", protect, getWishlistForCustomer);

// Customer-scoped invoice route
router.get('/:customerId/invoices/:bookingId', async (req, res) => {
  const { customerId, bookingId } = req.params;
  // Check that the booking belongs to the customer
  const Booking = (await import('../models/Booking.js')).default;
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }
  if (booking.customer.toString() !== customerId) {
    return res.status(403).json({ success: false, message: 'Booking does not belong to this customer' });
  }
  // Attach bookingId param for getInvoiceUrl
  req.params.bookingId = bookingId;
  return getInvoiceUrl(req, res);
});

// 🛡️ Admin routes
router.get("/", getCustomers);
router.get("/:id", getCustomer);
router.post("/", uploadImage.single("file"), createCustomer);
router.put("/:id", uploadImage.single("file"), updateCustomer);
router.delete("/:id", deleteCustomer);

export default router;
