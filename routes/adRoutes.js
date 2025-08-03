import express from "express";
import {
  createAd,
  getAds,
  getAdById,
  updateAd,
  deleteAd,
  trackAdView,
  trackAdClick
} from "../controllers/adController.js";

import { uploadImage } from "../middlewares/upload.js";

const router = express.Router();

// ✅ Create ad with media upload
router.post("/", uploadImage.single("file"), createAd);

// ✅ Update ad with media upload
router.put("/:id", uploadImage.single("file"), updateAd);

// 📥 Get all ads with optional filters
router.get("/", getAds);

// 🔍 Get ad by ID
router.get("/:id", getAdById);

// ❌ Delete ad
router.delete("/:id", deleteAd);

// 📊 Track ad view
router.post("/:id/view", trackAdView);

// 📈 Track ad click
router.post("/:id/click", trackAdClick);

export default router;
