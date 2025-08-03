import express from "express";
import {
  createCoupon,
  getCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  validateCoupon
} from "../controllers/couponController.js";

const router = express.Router();

// Create a new coupon
router.post("/", createCoupon);

// Get all coupons
router.get("/", getCoupons);

// Get a coupon by ID
router.get("/:id", getCouponById);

// Update a coupon
router.put("/:id", updateCoupon);

// Delete a coupon
router.delete("/:id", deleteCoupon);

// Validate a coupon
router.post("/validate", validateCoupon);

export default router;