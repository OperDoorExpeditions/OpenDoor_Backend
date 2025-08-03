import Guide from "../models/Guide.js";
import Package from "../models/Package.js";
import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";

// Create Guide
export const createGuide = async (req, res) => {
  try {
    const guideData = req.body;
    const guideId = `G${Date.now().toString().slice(-3)}`;

    let avatarUrl = "";
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "guides/avatars",
      });
      avatarUrl = result.secure_url;
    }

    const newGuide = new Guide({
      guideId,
      name: guideData.name,
      avatar: avatarUrl,
      initials: guideData.initials,
      specialization: guideData.specialization || [],
      experience: guideData.experience,
      languages: guideData.languages || [],
      status: guideData.status || "Active",
      rating: guideData.rating || 0,
      notes: guideData.notes,
      tags: guideData.tags || [],
    });

    await newGuide.save();
    res.status(201).json({ success: true, data: newGuide });
  } catch (error) {
    console.error("Error creating guide:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get All Guides
export const getGuides = async (req, res) => {
  try {
    const { status, specialization, rating } = req.query;
    const query = {};

    if (status) query.status = status;
    if (specialization) query.specialization = specialization;
    if (rating) query.rating = { $gte: parseFloat(rating) };

    const guides = await Guide.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: guides });
  } catch (error) {
    console.error("Error getting guides:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Guide by ID
export const getGuideById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid guide ID" });
    }

    const guide = await Guide.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ success: false, message: "Guide not found" });
    }

    res.status(200).json({ success: true, data: guide });
  } catch (error) {
    console.error("Error getting guide:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update Guide
export const updateGuide = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid guide ID" });
    }

    const guide = await Guide.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ success: false, message: "Guide not found" });
    }

    if (req.file) {
      if (guide.avatar) {
        const publicId = guide.avatar.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(`guides/avatars/${publicId}`);
      }

      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "guides/avatars",
      });
      guide.avatar = result.secure_url;
    }

    Object.assign(guide, req.body);
    await guide.save();

    res.status(200).json({ success: true, data: guide });
  } catch (error) {
    console.error("Error updating guide:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete Guide
export const deleteGuide = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid guide ID" });
    }

    const guide = await Guide.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ success: false, message: "Guide not found" });
    }

    if (guide.avatar) {
      const publicId = guide.avatar.split("/").pop().split(".")[0];
      await cloudinary.uploader.destroy(`guides/avatars/${publicId}`);
    }

    await guide.deleteOne();
    res.status(200).json({ success: true, message: "Guide deleted successfully" });
  } catch (error) {
    console.error("Error deleting guide:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update Guide Status
export const updateGuideStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid guide ID" });
    }

    const { status } = req.body;
    if (!["Active", "Inactive", "On Leave"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const guide = await Guide.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ success: false, message: "Guide not found" });
    }

    guide.status = status;
    await guide.save();

    res.status(200).json({ success: true, data: guide });
  } catch (error) {
    console.error("Error updating guide status:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Assign Package to Guide
export const assignPackageToGuide = async (req, res) => {
  try {
    const { guideId, packageId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(guideId) || !mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: "Invalid guide or package ID" });
    }

    const guide = await Guide.findById(guideId);
    if (!guide) {
      return res.status(404).json({ success: false, message: "Guide not found" });
    }

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }

    if (guide.assignedPackages?.includes(packageId)) {
      return res.status(400).json({ success: false, message: "Guide is already assigned to this package" });
    }

    guide.assignedPackages = guide.assignedPackages || [];
    guide.assignedPackages.push(packageId);
    await guide.save();

    pkg.assignedGuides = pkg.assignedGuides || [];
    pkg.assignedGuides.push(guideId);
    await pkg.save();

    res.status(200).json({
      success: true,
      message: "Package assigned to guide successfully",
      data: { guide, package: pkg },
    });
  } catch (error) {
    console.error("Error assigning package to guide:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ Remove Package from Guide
export const removePackageFromGuide = async (req, res) => {
  try {
    const { guideId, packageId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(guideId) || !mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: "Invalid guide or package ID" });
    }

    const guide = await Guide.findById(guideId);
    if (!guide) {
      return res.status(404).json({ success: false, message: "Guide not found" });
    }

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }

    guide.assignedPackages = guide.assignedPackages?.filter(id => id.toString() !== packageId);
    await guide.save();

    pkg.assignedGuides = pkg.assignedGuides?.filter(id => id.toString() !== guideId);
    await pkg.save();

    res.status(200).json({
      success: true,
      message: "Package removed from guide successfully",
      data: { guide, package: pkg },
    });
  } catch (error) {
    console.error("Error removing package from guide:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
