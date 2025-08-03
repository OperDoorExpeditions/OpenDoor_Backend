import Package from "../models/Package.js"
import Category from "../models/Category.js"
import mongoose from "mongoose"
import Coupon from "../models/Coupon.js"
import axios from 'axios'
import GoogleReview from '../models/GoogleReview.js'
import AWS from 'aws-sdk';

// S3 instance for deletion
const s3 = new AWS.S3();
const BUCKET_NAME = 'trippy-india-uploads';

function getS3KeyFromUrl(url) {
  // Extract the S3 key from the full URL
  const match = url.match(/trippy-india-uploads\/(.*)$/);
  return match ? match[1] : null;
}

// Create Package
export const createPackage = async (req, res) => {
  try {
    console.log("\n=== Starting Package Creation ===");
    console.log("Request body:", req.body);
    console.log("Request files:", req.files);
    
    const packageData = req.body;

    // Validate required fields
    const requiredFields = [
      'name',
      'description',
      'overview',
      'duration',
      'originalPrice',
      'city',
      'state',
      'category',
      'maxParticipants'
    ];

    const missingFields = requiredFields.filter(field => !packageData[field]);
    if (missingFields.length > 0) {
      console.log("  Missing required fields:", missingFields);
      return res.status(400).json({ 
        success: false, 
        message: `Missing required fields: ${missingFields.join(', ')}` 
      });
    }

    // Validate category
    if (!mongoose.Types.ObjectId.isValid(packageData.category.trim())) {
      console.log("  Invalid category ID:", packageData.category);
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }

    const categoryExists = await Category.findById(packageData.category.trim());
    if (!categoryExists) {
      console.log("  Category not found:", packageData.category);
      return res.status(400).json({ success: false, message: "Category not found" });
    }

    // Process images and PDF (S3 .location)
    let images = {
      cardImage: req.files?.cardImage?.[0]?.location || "",
      trekMap: req.files?.trekMap?.[0]?.location || "",
      gallery: req.files?.gallery ? req.files.gallery.map(file => file.location) : []
    };

    const pdf = req.files?.pdf ? req.files.pdf.map(file => file.location) : [];

    // Helper to safely parse arrays/objects
    const safeParse = (value, fallback = []) => {
      if (!value) return fallback;
      if (Array.isArray(value)) return value;
      try {
        return JSON.parse(value);
      } catch {
        return typeof value === "string" ? value.split("\n") : fallback;
      }
    };

    // Create new package with all model fields
    const newPackage = new Package({
      name: packageData.name.trim(),
      description: packageData.description.trim(),
      overview: packageData.overview.trim(),
      duration: packageData.duration.trim(),
      originalPrice: packageData.originalPrice,
      offerPrice: packageData.offerPrice,
      advancePayment: packageData.advancePayment,
      city: packageData.city.trim(),
      state: packageData.state.trim(),
      region: packageData.region?.trim() || "",
      category: packageData.category.trim(),
      coupons: safeParse(packageData.coupons, []),
      inclusions: safeParse(packageData.inclusions, []),
      exclusions: safeParse(packageData.exclusions, []),
      itinerary: safeParse(packageData.itinerary, []),
      maxParticipants: packageData.maxParticipants.trim(),
      isActive: packageData.isActive ?? true,
      isFeatured: packageData.isFeatured ?? false,
      startDate: packageData.startDate,
      endDate: packageData.endDate,
      howToReach: safeParse(packageData.howToReach, []),
      fitnessRequired: safeParse(packageData.fitnessRequired, []),
      cancellationPolicy: safeParse(packageData.cancellationPolicy, []),
      whatToCarry: safeParse(packageData.whatToCarry, []),
      trekInfo: safeParse(packageData.trekInfo, []),
      batchDates: safeParse(packageData.batchDates, []),
      additionalServices: safeParse(packageData.additionalServices, []),
      faq: safeParse(packageData.faq, []),
      images,
      pdf,
      assignedGuides: safeParse(packageData.assignedGuides, []),
      views: packageData.views ?? 0,
      bookingsCount: packageData.bookingsCount ?? 0,
      rating: packageData.rating ?? 0,
      tags: safeParse(packageData.tags, []),
      isNew: packageData.isNew ?? false,
      standoutReason: packageData.standoutReason,
      isTrending: packageData.isTrending ?? false,
      trendingScore: packageData.trendingScore ?? 0,
      moreLikeThis: safeParse(packageData.moreLikeThis, []),
      season: packageData.season,
      labels: safeParse(packageData.labels, [])
    });

    await newPackage.save();
    console.log("  Package saved successfully:", newPackage._id);
    
    res.status(201).json({ success: true, data: { ...newPackage.toObject(), images, pdf } });
  } catch (error) {
    console.error("\n=== Error in createPackage ===");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Request body:", req.body);
    console.error("Request files:", req.files);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get All Packages
export const getPackages = async (req, res) => {
  try {
    let { category, isActive, isFeatured } = req.query;
    const query = {};

    if (category) {
      // If category is a valid ObjectId, use as is
      if (mongoose.Types.ObjectId.isValid(category)) {
        query.category = category;
      } else {
        // Try to find category by name (case-insensitive, spaces or plus)
        const normalized = category.replace(/\+/g, ' ');
        const regex = new RegExp(`^${normalized.replace(/\s+/g, '[\\s\\+]+')}$`, 'i');
        const catDoc = await Category.findOne({ name: { $regex: regex } });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          // No matching category, return empty result
          return res.status(200).json({ success: true, data: [], total: 0 });
        }
      }
    }
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    if (isFeatured !== undefined) {
      query.isFeatured = isFeatured === 'true';
    }

    const packages = await Package.find(query)
      .populate("category")
      .populate({
        path: "coupons",
        match: { status: "active" },
        select: "code discount type minPurchase maxDiscount validFrom validTo usageLimit usedCount"
      })
      .lean();

    // Format the response to include coupon details and direct URLs
    const formattedPackages = packages.map(pkg => ({
      ...pkg,
      images: pkg.images,
      pdf: pkg.pdf,
      coupons: Array.isArray(pkg.coupons) ? pkg.coupons.map(coupon => ({
        ...coupon,
        couponDetails: {
          code: coupon.code,
          discount: coupon.discount,
          type: coupon.type,
          minPurchase: coupon.minPurchase,
          maxDiscount: coupon.maxDiscount,
          validFrom: coupon.validFrom,
          validTo: coupon.validTo,
          usageLimit: coupon.usageLimit,
          usedCount: coupon.usedCount,
          remainingUses: coupon.usageLimit - coupon.usedCount,
          validity: {
            isActive: true,
            isExpired: false,
            daysRemaining: Math.ceil((coupon.validTo - new Date()) / (1000 * 60 * 60 * 24))
          }
        }
      })) : []
    }));

    res.status(200).json({
      success: true,
      data: formattedPackages,
      total: formattedPackages.length
    });
  } catch (error) {
    console.error("Error getting packages:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Package By ID or Slug
export const getPackageById = async (req, res) => {
  try {
    const { id } = req.params;
    let packageData;

    // Check if the id is a valid ObjectId
    if (mongoose.Types.ObjectId.isValid(id)) {
      packageData = await Package.findById(id).populate("category").lean();
    } else {
      // If not a valid ObjectId, treat it as a slug
      packageData = await Package.findOne({ slug: id }).populate("category").lean();
    }

    if (!packageData) {
      return res.status(404).json({ 
        success: false, 
        message: "Package not found",
        details: { identifier: id }
      });
    }

    res.status(200).json({ 
      success: true, 
      data: { 
        ...packageData, 
        images: packageData.images, 
        pdf: packageData.pdf 
      } 
    });
  } catch (error) {
    console.error("Error getting package:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: {
        errorType: error.name,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

// Get Package By Slug (Alternative endpoint)
export const getPackageBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const packageData = await Package.findOne({ slug }).populate("category").lean();

    if (!packageData) {
      return res.status(404).json({ 
        success: false, 
        message: "Package not found",
        details: { slug }
      });
    }

    res.status(200).json({ 
      success: true, 
      data: { 
        ...packageData, 
        images: packageData.images, 
        pdf: packageData.pdf 
      } 
    });
  } catch (error) {
    console.error("Error getting package by slug:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: {
        errorType: error.name,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

// Update Package
export const updatePackage = async (req, res) => {
  try {
    const packageId = req.params.id

    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" })
    }

    const packageData = req.body
    console.log("Incoming package data:", packageData)

    const existingPackage = await Package.findById(packageId)
    if (!existingPackage) {
      return res.status(404).json({ success: false, message: "Package not found" })
    }

    // Validate category
    if (packageData.category) {
      const trimmedCatId = packageData.category.trim()
      if (!mongoose.Types.ObjectId.isValid(trimmedCatId)) {
        return res.status(400).json({ success: false, message: "Invalid category ID" })
      }

      const categoryExists = await Category.findById(trimmedCatId)
      if (!categoryExists) {
        return res.status(400).json({ success: false, message: "Category not found" })
      }
    }

    // Handle image and PDF files (replace old with new if uploaded, clear if empty array sent)
    let images = { ...existingPackage.images };
    if (req.files?.cardImage?.[0]?.location) {
      images.cardImage = req.files.cardImage[0].location;
    }
    if (req.files?.trekMap?.[0]?.location) {
      images.trekMap = req.files.trekMap[0].location;
    }
    if (req.files?.gallery) {
      images.gallery = req.files.gallery.map(f => f.location);
    }
    const pdf = req.files?.pdf ? req.files.pdf.map(file => file.location) : existingPackage.pdf;

    // Helper to safely parse arrays/objects
    const safeParse = (value, fallback = []) => {
      if (!value) return fallback
      if (Array.isArray(value)) return value
      try {
        return JSON.parse(value)
      } catch {
        return typeof value === "string" ? value.split("\n") : fallback
      }
    }

    // Log final update data
    const finalUpdate = {
      ...packageData,
      images,
      pdf,
      inclusions: safeParse(packageData.inclusions, existingPackage.inclusions),
      exclusions: safeParse(packageData.exclusions, existingPackage.exclusions),
      itinerary: safeParse(packageData.itinerary, existingPackage.itinerary),
      howToReach: safeParse(packageData.howToReach, existingPackage.howToReach),
      fitnessRequired: safeParse(packageData.fitnessRequired, existingPackage.fitnessRequired),
      cancellationPolicy: safeParse(packageData.cancellationPolicy, existingPackage.cancellationPolicy),
      whatToCarry: safeParse(packageData.whatToCarry, existingPackage.whatToCarry),
      trekInfo: safeParse(packageData.trekInfo, existingPackage.trekInfo),
      batchDates: safeParse(packageData.batchDates, existingPackage.batchDates),
      additionalServices: safeParse(packageData.additionalServices, existingPackage.additionalServices),
      faq: safeParse(packageData.faq, existingPackage.faq),
      assignedGuides: safeParse(packageData.assignedGuides, existingPackage.assignedGuides),
      tags: safeParse(packageData.tags, existingPackage.tags),
      isNew: packageData.isNew ?? existingPackage.isNew,
      standoutReason: packageData.standoutReason ?? existingPackage.standoutReason,
      isTrending: packageData.isTrending ?? existingPackage.isTrending,
      trendingScore: packageData.trendingScore ?? existingPackage.trendingScore,
      moreLikeThis: safeParse(packageData.moreLikeThis, existingPackage.moreLikeThis),
      season: packageData.season ?? existingPackage.season,
      labels: safeParse(packageData.labels, existingPackage.labels),
      views: packageData.views ?? existingPackage.views,
      bookingsCount: packageData.bookingsCount ?? existingPackage.bookingsCount,
      rating: packageData.rating ?? existingPackage.rating,
      coupons: safeParse(packageData.coupons, existingPackage.coupons),
      // Remove location if not in model
    }

    console.log("Final update data:", finalUpdate)

    // Update in DB
    const updatedPackage = await Package.findByIdAndUpdate(
      packageId,
      finalUpdate,
      { new: true, runValidators: true }
    )

    res.status(200).json({ success: true, data: { ...updatedPackage.toObject(), images: updatedPackage.images, pdf: updatedPackage.pdf } })
  } catch (error) {
    console.error("Error updating package:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Delete Package
export const deletePackage = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" })
    }

    const packageData = await Package.findByIdAndDelete(req.params.id)

    if (!packageData) {
      return res.status(404).json({ success: false, message: "Package not found" })
    }

    res.status(200).json({ success: true, message: "Package deleted successfully" })
  } catch (error) {
    console.error("Error updating package:", error)  // Logs the complete error object
    console.error("Error details:", error.stack)    // Logs the stack trace for more context
    res.status(500).json({ success: false, error: error.message })
  }}

// Get Categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
    res.status(200).json({ success: true, data: categories })
  } catch (error) {
    console.error("Error getting categories:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Apply coupon to package
export const applyCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const { couponCode, amount } = req.body;

    console.log("Applying coupon:", { packageId: id, couponCode, amount });

    // Validate package ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.error("Invalid package ID:", id);
      return res.status(400).json({ 
        success: false, 
        message: "Invalid package ID",
        details: { providedId: id }
      });
    }

    // Validate coupon code
    if (!couponCode || typeof couponCode !== 'string') {
      console.error("Invalid coupon code:", couponCode);
      return res.status(400).json({ 
        success: false, 
        message: "Valid coupon code is required",
        details: { providedCode: couponCode }
      });
    }

    // Validate amount
    if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid total amount is required for coupon application",
        details: { amount }
      });
    }

    // Find the package
    const packageData = await Package.findById(id);
    if (!packageData) {
      console.error("Package not found:", id);
      return res.status(404).json({ 
        success: false, 
        message: "Package not found",
        details: { packageId: id }
      });
    }

    // Find the coupon
    const coupon = await Coupon.findOne({ 
      code: couponCode.toUpperCase().trim(),
      status: "active"
    });

    if (!coupon) {
      console.error("Coupon not found or inactive:", couponCode);
      return res.status(404).json({ 
        success: false, 
        message: "Invalid or inactive coupon code",
        details: { couponCode }
      });
    }

    // Validate minPurchase
    if (amount < coupon.minPurchase) {
      return res.status(400).json({
        success: false,
        message: "Minimum purchase amount not met for this coupon",
        details: { amount, minPurchase: coupon.minPurchase }
      });
    }

    // Calculate discount
    const discountAmount = coupon.calculateDiscount(amount);
    const finalPrice = amount - discountAmount;

    // Increment used count
    coupon.usedCount += 1;
    await coupon.save();

    res.status(200).json({
      success: true,
      data: {
        discount: discountAmount,
        finalPrice: finalPrice,
        coupon: {
          code: coupon.code,
          discount: coupon.discount,
          type: coupon.type,
          minPurchase: coupon.minPurchase,
          maxDiscount: coupon.maxDiscount,
          validFrom: coupon.validFrom,
          validTo: coupon.validTo,
          usageLimit: coupon.usageLimit,
          usedCount: coupon.usedCount,
          remainingUses: coupon.usageLimit - coupon.usedCount
        }
      }
    });
  } catch (error) {
    console.error("Error applying coupon:", {
      error: error.message,
      stack: error.stack,
      requestParams: req.params,
      requestBody: req.body
    });
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: {
        errorType: error.name,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

// Get available coupons for a package
export const getAvailableCoupons = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Request params:", { id });

    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.error("Invalid package ID:", id);
      return res.status(400).json({ 
        success: false, 
        message: "Invalid package ID",
        details: { providedId: id }
      });
    }

    // Find the package
    const packageData = await Package.findById(id);
    if (!packageData) {
      console.error("Package not found:", id);
      return res.status(404).json({ 
        success: false, 
        message: "Package not found",
        details: { packageId: id }
      });
    }

    console.log("Package found:", {
      id: packageData._id,
      name: packageData.name,
      offerPrice: packageData.offerPrice,
      coupons: packageData.coupons
    });

    // Get all coupons for this package
    const coupons = await Coupon.find({
      _id: { $in: packageData.coupons },
      status: "active"
    }).select("code discount type minPurchase maxDiscount validFrom validTo usageLimit usedCount");

    console.log("Found coupons:", coupons.length);

    // Filter coupons that haven't exceeded their usage limit and are within validity period
    const now = new Date();
    const availableCoupons = coupons.filter(coupon => {
      // Convert dates to Date objects and set time to start/end of day
      const validFrom = new Date(coupon.validFrom);
      validFrom.setHours(0, 0, 0, 0);
      
      const validTo = new Date(coupon.validTo);
      validTo.setHours(23, 59, 59, 999);
      
      const currentDate = new Date(now);
      currentDate.setHours(0, 0, 0, 0);
      
      const isWithinValidity = currentDate >= validFrom && currentDate <= validTo;
      const hasUsesRemaining = coupon.usedCount < coupon.usageLimit;

      console.log(`Coupon ${coupon.code} validation:`, {
        isWithinValidity,
        hasUsesRemaining,
        validFrom: validFrom.toISOString(),
        validTo: validTo.toISOString(),
        currentDate: currentDate.toISOString()
      });

      return isWithinValidity && hasUsesRemaining;
    });

    console.log("Available coupons after filtering:", availableCoupons.length);

    // Format the response
    const formattedCoupons = availableCoupons.map(coupon => {
      const validFrom = new Date(coupon.validFrom);
      const validTo = new Date(coupon.validTo);
      const daysRemaining = Math.ceil((validTo - now) / (1000 * 60 * 60 * 24));

      return {
        ...coupon,
        couponDetails: {
          code: coupon.code,
          discount: coupon.discount,
          type: coupon.type,
          minPurchase: coupon.minPurchase,
          maxDiscount: coupon.maxDiscount,
          validFrom: validFrom,
          validTo: validTo,
          usageLimit: coupon.usageLimit,
          usedCount: coupon.usedCount,
          remainingUses: coupon.usageLimit - coupon.usedCount,
          validity: {
            isActive: true,
            isExpired: false,
            daysRemaining: daysRemaining
          }
        }
      };
    });

    res.status(200).json({
      success: true,
      data: {
        package: {
          id: packageData._id,
          name: packageData.name,
          offerPrice: packageData.offerPrice
        },
        availableCoupons: formattedCoupons
      }
    });
  } catch (error) {
    console.error("Error getting available coupons:", {
      error: error.message,
      stack: error.stack,
      requestParams: req.params
    });
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: {
        errorType: error.name,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
};

// Get Featured Packages
export const getFeaturedPackages = async (req, res) => {
  try {
    const packages = await Package.find({ isFeatured: true, isActive: true })
      .populate("category")
      .lean();
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Trending Packages (by views)
export const getTrendingPackages = async (req, res) => {
  try {
    const packages = await Package.find({ isActive: true })
      .sort({ views: -1 })
      .populate("category")
      .lean();
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get New Packages (isNew or createdAt in last 30 days)
export const getNewPackages = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const packages = await Package.find({
      isActive: true,
      $or: [
        { isNew: true },
        { createdAt: { $gte: thirtyDaysAgo } }
      ]
    })
      .sort({ createdAt: -1 })
      .populate("category")
      .lean();
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Top Rated Packages
export const getTopRatedPackages = async (req, res) => {
  try {
    const packages = await Package.find({ isActive: true })
      .sort({ rating: -1 })
      .populate("category")
      .lean();
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Packages By Category (grouped)
export const getPackagesByCategory = async (req, res) => {
  try {
    const categories = await Category.find().lean();
    const data = await Promise.all(categories.map(async (cat) => {
      const packages = await Package.find({ category: cat._id, isActive: true })
        .populate("category")
        .lean();
      return { category: cat, packages };
    }));
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Packages By Tag
export const getPackagesByTag = async (req, res) => {
  try {
    const { tag } = req.params;
    const packages = await Package.find({ tags: tag, isActive: true })
      .populate("category")
      .lean();
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Packages By Category Name
export const getPackagesByCategoryName = async (req, res) => {
  try {
    let { name } = req.params;
    if (!name) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }
    // Replace + with space and build a regex that matches both ' ' and '+' between words
    // e.g. 'char+dham' or 'char dham' should match 'Char Dham' in DB
    const normalized = name.replace(/\+/g, ' ');
    // Build regex: match any number of spaces or plus between words
    const regex = new RegExp(`^${normalized.replace(/\s+/g, '[\\s\\+]+')}$`, 'i');
    const category = await Category.findOne({ name: { $regex: regex } });
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    const packages = await Package.find({ category: category._id, isActive: true })
      .populate("category")
      .lean();
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    console.error("Error getting packages by category name:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// --- Google Reviews API ---
const GOOGLE_API_KEY = 'AIzaSyA84ETZGFuusJvcDFReo6oizxvddex5jgQ';
const GOOGLE_PLACE_ID = 'ChIJ4T4mpzYkooERMy1CW4q7qtY';

export const fetchGoogleReviews = async () => {
  const response = await axios.get(
    'https://maps.googleapis.com/maps/api/place/details/json',
    {
      params: {
        place_id: GOOGLE_PLACE_ID,
        key: GOOGLE_API_KEY,
        fields: 'reviews,rating,name',
      },
    }
  );
  return response.data.result?.reviews || [];
};

// Save or update Google reviews in DB
export const fetchAndSaveGoogleReviews = async () => {
  const reviews = await fetchGoogleReviews();
  for (const review of reviews) {
    await GoogleReview.findOneAndUpdate(
      { review_id: review.review_id || (review.author_name + review.time) },
      {
        review_id: review.review_id || (review.author_name + review.time),
        author_name: review.author_name,
        profile_photo_url: review.profile_photo_url,
        rating: review.rating,
        text: review.text,
        time: review.time,
        relative_time_description: review.relative_time_description,
        language: review.language,
        original_language: review.original_language,
        translated: review.translated,
      },
      { upsert: true, new: true }
    );
  }
  return reviews.length;
};

// API: Get Google reviews from DB
export const getGoogleReviews = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const reviews = await GoogleReview.find().sort({ time: -1 });
    console.log('Fetched Google Reviews from DB:', reviews);
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}; 

// Export packages to CSV
export const exportPackagesToCSV = async (req, res) => {
  try {
    const packages = await Package.find()
      .populate('category', 'name')
      .populate('vendor', 'name')
      .populate('assignedGuides', 'name')
      .lean();

    if (!packages || packages.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "No packages found to export" 
      });
    }

    // Create CSV header
    const headers = [
      'ID', 'Name', 'Slug', 'Description', 'Overview', 'Duration', 
      'Original Price', 'Offer Price', 'Advance Payment', 'City', 'State', 
      'Region', 'Category', 'Max Participants', 'Is Active', 'Is Featured',
      'Start Date', 'End Date', 'Trip Type', 'Season', 'Rating', 'Views',
      'Bookings Count', 'Tags', 'Labels', 'Standout Reason', 'Is New',
      'Is Trending', 'Trending Score', 'Created At', 'Updated At'
    ];

    // Convert packages to CSV rows
    const csvRows = packages.map(pkg => [
      pkg._id,
      `"${(pkg.name || '').replace(/"/g, '""')}"`,
      pkg.slug || '',
      `"${(pkg.description || '').replace(/"/g, '""')}"`,
      `"${(pkg.overview || '').replace(/"/g, '""')}"`,
      pkg.duration || '',
      pkg.originalPrice || '',
      pkg.offerPrice || '',
      pkg.advancePayment || '',
      pkg.city || '',
      pkg.state || '',
      pkg.region || '',
      pkg.category?.name || '',
      pkg.maxParticipants || '',
      pkg.isActive ? 'Yes' : 'No',
      pkg.isFeatured ? 'Yes' : 'No',
      pkg.startDate || '',
      pkg.endDate || '',
      pkg.tripType || '',
      pkg.season || '',
      pkg.rating || '',
      pkg.views || '',
      pkg.bookingsCount || '',
      `"${(pkg.tags || []).join(', ')}"`,
      `"${(pkg.labels || []).join(', ')}"`,
      `"${(pkg.standoutReason || '').replace(/"/g, '""')}"`,
      pkg.isNew ? 'Yes' : 'No',
      pkg.isTrending ? 'Yes' : 'No',
      pkg.trendingScore || '',
      pkg.createdAt ? new Date(pkg.createdAt).toISOString() : '',
      pkg.updatedAt ? new Date(pkg.updatedAt).toISOString() : ''
    ]);

    // Combine headers and rows
    const csvContent = [headers, ...csvRows]
      .map(row => row.join(','))
      .join('\n');

    // Set response headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="packages_export_${new Date().toISOString().split('T')[0]}.csv"`);
    
    res.status(200).send(csvContent);
  } catch (error) {
    console.error('Error exporting packages to CSV:', error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to export packages to CSV",
      error: error.message 
    });
  }
};

// Import packages from CSV
export const importPackagesFromCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: "Please upload a CSV file" 
      });
    }

    // Read CSV file content
    const csvContent = req.file.buffer.toString('utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      return res.status(400).json({ 
        success: false, 
        message: "CSV file is empty or invalid" 
      });
    }

    // Parse headers
    const headers = lines[0].split(',').map(h => h.trim());
    const dataRows = lines.slice(1);

    const results = {
      total: dataRows.length,
      successful: 0,
      failed: 0,
      errors: []
    };

    // Process each row
    for (let i = 0; i < dataRows.length; i++) {
      try {
        const row = dataRows[i];
        const values = parseCSVRow(row);
        
        if (values.length < headers.length) {
          results.failed++;
          results.errors.push(`Row ${i + 2}: Insufficient data`);
          continue;
        }

        // Create package data object
        const packageData = {};
        headers.forEach((header, index) => {
          if (values[index] !== undefined) {
            packageData[header.toLowerCase().replace(/\s+/g, '')] = values[index];
          }
        });

        // Validate required fields
        if (!packageData.name || !packageData.description || !packageData.overview) {
          results.failed++;
          results.errors.push(`Row ${i + 2}: Missing required fields (name, description, overview)`);
          continue;
        }

        // Find category by name
        let categoryId = null;
        if (packageData.category) {
          const category = await Category.findOne({ 
            name: { $regex: new RegExp(packageData.category, 'i') } 
          });
          if (category) {
            categoryId = category._id;
          } else {
            results.failed++;
            results.errors.push(`Row ${i + 2}: Category "${packageData.category}" not found`);
            continue;
          }
        }

        // Prepare package data
        const newPackageData = {
          name: packageData.name.trim(),
          description: packageData.description.trim(),
          overview: packageData.overview.trim(),
          duration: packageData.duration || '',
          originalPrice: packageData.originalprice || '',
          offerPrice: packageData.offerprice || '',
          advancePayment: packageData.advancepayment || '',
          city: packageData.city || '',
          state: packageData.state || '',
          region: packageData.region || '',
          category: categoryId,
          maxParticipants: packageData.maxparticipants || '',
          isActive: packageData.isactive?.toLowerCase() === 'yes',
          isFeatured: packageData.isfeatured?.toLowerCase() === 'yes',
          startDate: packageData.startdate || '',
          endDate: packageData.enddate || '',
          tripType: packageData.triptype || '',
          season: packageData.season || '',
          rating: parseFloat(packageData.rating) || 0,
          views: parseInt(packageData.views) || 0,
          bookingsCount: parseInt(packageData.bookingscount) || 0,
          tags: packageData.tags ? packageData.tags.split(',').map(tag => tag.trim()) : [],
          labels: packageData.labels ? packageData.labels.split(',').map(label => label.trim()) : [],
          standoutReason: packageData.standoutreason || '',
          isNew: packageData.isnew?.toLowerCase() === 'yes',
          isTrending: packageData.istrending?.toLowerCase() === 'yes',
          trendingScore: parseFloat(packageData.trendingscore) || 0
        };

        // Create new package
        const newPackage = new Package(newPackageData);
        await newPackage.save();
        
        results.successful++;
      } catch (error) {
        results.failed++;
        results.errors.push(`Row ${i + 2}: ${error.message}`);
      }
    }

    res.status(200).json({
      success: true,
      message: `Import completed. ${results.successful} successful, ${results.failed} failed`,
      results
    });

  } catch (error) {
    console.error('Error importing packages from CSV:', error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to import packages from CSV",
      error: error.message 
    });
  }
};

// Helper function to parse CSV row (handles quoted values)
const parseCSVRow = (row) => {
  const values = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current.trim());
  return values;
}; 
