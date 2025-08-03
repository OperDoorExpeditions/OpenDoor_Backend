import Coupon from "../models/Coupon.js";
import mongoose from "mongoose";
import Package from "../models/Package.js"; // Import the Package model

// Create a new coupon
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discount,
      type,
      minPurchase,
      maxDiscount,
      validFrom,
      validTo,
      usageLimit,
      packageId
    } = req.body;

    // Validate required fields
    if (!code || !discount || !type || !minPurchase || !maxDiscount || !validFrom || !validTo || !usageLimit) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Validate dates
    const fromDate = new Date(validFrom);
    const toDate = new Date(validTo);
    if (fromDate >= toDate) {
      return res.status(400).json({ success: false, message: "Valid from date must be before valid to date" });
    }

    // Validate discount type
    if (type === "percentage" && discount > 100) {
      return res.status(400).json({ success: false, message: "Percentage discount cannot exceed 100%" });
    }

    // Validate packageId if provided
    if (packageId) {
      if (!mongoose.Types.ObjectId.isValid(packageId)) {
        return res.status(400).json({ success: false, message: "Invalid package ID" });
      }

      // Check if the package exists and is active
      const packageExists = await Package.findById(packageId);
      if (!packageExists) {
        return res.status(404).json({ success: false, message: "Package not found" });
      }
      if (!packageExists.isActive) {
        return res.status(400).json({ success: false, message: "Package is not active" });
      }
    }

    // Create new coupon
    const newCoupon = new Coupon({
      code: code.toUpperCase(),
      discount,
      type,
      minPurchase,
      maxDiscount,
      validFrom,
      validTo,
      usageLimit,
      packages: packageId ? [packageId] : [],
      status: "active"
    });

    await newCoupon.save();

    // If packageId was provided, update both the package and coupon
    if (packageId) {
      // Add coupon to package's coupons array
      await Package.findByIdAndUpdate(
        packageId,
        { $addToSet: { coupons: newCoupon._id } },
        { new: true }
      );

      // Add package to coupon's packages array
      await Coupon.findByIdAndUpdate(
        newCoupon._id,
        { $addToSet: { packages: packageId } },
        { new: true }
      );
    }

    // Get the created coupon with populated package details
    const createdCoupon = await Coupon.findById(newCoupon._id)
      .populate({
        path: 'packages',
        select: 'name description originalPrice offerPrice location category isActive'
      });

    res.status(201).json({ 
      success: true, 
      data: {
        ...createdCoupon.toObject(),
        couponDetails: createdCoupon.couponDetails
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Coupon code already exists" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all coupons
export const getCoupons = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    const coupons = await Coupon.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get coupon by ID
export const getCouponById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon ID" });
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update coupon
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon ID" });
    }

    // Validate dates if provided
    if (updateData.validFrom && updateData.validTo) {
      const fromDate = new Date(updateData.validFrom);
      const toDate = new Date(updateData.validTo);
      if (fromDate >= toDate) {
        return res.status(400).json({ success: false, message: "Valid from date must be before valid to date" });
      }
    }

    // Validate discount if provided
    if (updateData.type === "percentage" && updateData.discount > 100) {
      return res.status(400).json({ success: false, message: "Percentage discount cannot exceed 100%" });
    }

    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Coupon code already exists" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete coupon
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon ID" });
    }

    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    res.status(200).json({ success: true, message: "Coupon deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Validate coupon
export const validateCoupon = async (req, res) => {
  try {
    const { code, amount } = req.body;

    if (!code || !amount) {
      return res.status(400).json({ success: false, message: "Coupon code and amount are required" });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Invalid coupon code" });
    }

    // Check if coupon is active
    if (coupon.status !== "active") {
      return res.status(400).json({ success: false, message: "Coupon is not active" });
    }

    // Check validity dates
    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validTo) {
      return res.status(400).json({ success: false, message: "Coupon is not valid at this time" });
    }

    // Check usage limit
    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: "Coupon usage limit exceeded" });
    }

    // Check minimum purchase amount
    if (amount < coupon.minPurchase) {
      return res.status(400).json({ 
        success: false, 
        message: `Minimum purchase amount of ${coupon.minPurchase} required` 
      });
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.type === "percentage") {
      discountAmount = (amount * coupon.discount) / 100;
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    } else {
      discountAmount = Math.min(coupon.discount, coupon.maxDiscount);
    }

    res.status(200).json({
      success: true,
      data: {
        coupon,
        discountAmount,
        finalAmount: amount - discountAmount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};