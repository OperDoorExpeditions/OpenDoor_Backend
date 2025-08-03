import express from "express";
import {
  createPackage,
  getPackages,
  getPackageById,
  getPackageBySlug,
  updatePackage,
  deletePackage,
  applyCoupon,
  getAvailableCoupons,
  getFeaturedPackages,
  getTrendingPackages,
  getNewPackages,
  getTopRatedPackages,
  getPackagesByCategory,
  getPackagesByTag,
  getGoogleReviews,
  getPackagesByCategoryName,
  exportPackagesToCSV,
  importPackagesFromCSV
} from "../controllers/packageController.js";

import multer from 'multer';
import { getStorage } from "../middlewares/upload.js";

const uploadAll = multer({ storage: getStorage('allfiles') });
const uploadCSV = multer({ storage: getStorage('csv') });

const router = express.Router();

// 🟢 Create package with multiple image and PDF upload (all files in one S3 folder)
router.post(
  "/create",
  uploadAll.fields([
    { name: 'cardImage', maxCount: 1 },
    { name: 'trekMap', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'pdf', maxCount: 5 }
  ]),
  createPackage
);

// 🔄 Update package with multiple image and PDF upload (all files in one S3 folder)
router.put(
  "/:id",
  uploadAll.fields([
    { name: 'cardImage', maxCount: 1 },
    { name: 'trekMap', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'pdf', maxCount: 5 }
  ]),
  updatePackage
);

// 📥 Get all packages
router.get("/", getPackages);

// 🎯 New endpoints for cards
router.get("/featured", getFeaturedPackages);
router.get("/trending", getTrendingPackages);
router.get("/new", getNewPackages);
router.get("/top-rated", getTopRatedPackages);
router.get("/by-category", getPackagesByCategory);
router.get('/category/:name', getPackagesByCategoryName);
router.get("/tags/:tag", getPackagesByTag);

// 🟡 Google reviews endpoint
router.get("/google-reviews", getGoogleReviews);

// 📊 CSV Export and Import
router.get("/export/csv", exportPackagesToCSV);
router.post("/import/csv", uploadCSV.single('csvFile'), importPackagesFromCSV);

// 🔍 Get package by ID
router.get("/:id", getPackageById);

// 🔍 Get package by slug (alternative)
router.get("/slug/:slug", getPackageBySlug);

// ❌ Delete package
router.delete("/:id", deletePackage);

// 🎟️ Coupons
router.get("/:id/available-coupons", getAvailableCoupons);
router.post("/:id/apply-coupon", applyCoupon);

export default router;
