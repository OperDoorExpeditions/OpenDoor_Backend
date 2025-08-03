import Ad from "../models/Ad.js";
import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";

// Create Ad
export const createAd = async (req, res) => {
  try {
    const adData = req.body;
    let mediaUrl = "";

    // Handle media upload (S3)
    if (req.file && req.file.location) {
      mediaUrl = req.file.location;
    }

    const newAd = new Ad({
      ...adData,
      mediaUrl: mediaUrl || adData.mediaUrl,
      mediaFile: req.file ? req.file.location : null
    });

    await newAd.save();
    res.status(201).json({ success: true, data: newAd });
  } catch (error) {
    console.error("Error creating ad:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get All Ads
export const getAds = async (req, res) => {
  try {
    const { type, status, placement } = req.query;
    const query = { isActive: true };

    if (type) query.type = type;
    if (status) query.status = status;
    if (placement) query.placement = placement;

    const ads = await Ad.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: ads });
  } catch (error) {
    console.error("Error getting ads:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Ad by ID
export const getAdById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ad ID" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }

    res.status(200).json({ success: true, data: ad });
  } catch (error) {
    console.error("Error getting ad:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update Ad
export const updateAd = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ad ID" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }

    // Handle media update (S3)
    if (req.file && req.file.location) {
      updateData.mediaUrl = req.file.location;
      updateData.mediaFile = req.file.location;
    }

    Object.assign(ad, updateData);
    await ad.save();

    res.status(200).json({ success: true, data: ad });
  } catch (error) {
    console.error("Error updating ad:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete Ad
export const deleteAd = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ad ID" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }

    // Delete media from Cloudinary if exists
    if (ad.mediaUrl) {
      const publicId = ad.mediaUrl.split("/").pop().split(".")[0];
      await cloudinary.uploader.destroy(`ads/${publicId}`);
    }

    ad.isActive = false;
    await ad.save();

    res.status(200).json({ success: true, message: "Ad deleted successfully" });
  } catch (error) {
    console.error("Error deleting ad:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Track Ad View
export const trackAdView = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ad ID" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }

    ad.views += 1;
    await ad.save();

    res.status(200).json({ success: true, message: "Ad view tracked" });
  } catch (error) {
    console.error("Error tracking ad view:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Track Ad Click
export const trackAdClick = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ad ID" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }

    ad.clicks += 1;
    await ad.save();

    res.status(200).json({ success: true, message: "Ad click tracked" });
  } catch (error) {
    console.error("Error tracking ad click:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}; 
