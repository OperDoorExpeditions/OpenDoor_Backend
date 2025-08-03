import express from "express";
import { 
  adminLogin, 
  registerAdmin,
  getAllPaymentRequests,
  processPaymentRequest,
  requestPaymentFromVendor,
  getVendorAnalytics,
  getAllVendorsWithAnalytics
} from "../controllers/adminController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// 🔐 Authentication Routes
router.post("/login", adminLogin);
router.post("/register", registerAdmin); // Optional

// 💰 Vendor Payment Management (Protected)
router.get("/payment-requests", authMiddleware, getAllPaymentRequests);
router.put("/payment-requests/:requestId/process", authMiddleware, processPaymentRequest);
router.post("/payment-requests/send-to-vendor", authMiddleware, requestPaymentFromVendor);

// 📊 Vendor Analytics (Protected)
router.get("/vendors/analytics", authMiddleware, getAllVendorsWithAnalytics);
router.get("/vendors/:vendorId/analytics", authMiddleware, getVendorAnalytics);

export default router;
