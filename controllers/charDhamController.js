import CharDham from "../models/CharDham.js";
import { uploadImage, uploadPDF } from "../middlewares/upload.js";

// Get All Char Dham Packages
export const getCharDhamPackages = async (req, res) => {
  try {
    const packages = await CharDham.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Single Char Dham Package
export const getCharDhamPackage = async (req, res) => {
  try {
    const charDhamPackage = await CharDham.findById(req.params.id);
    if (!charDhamPackage) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }
    res.status(200).json({ success: true, data: charDhamPackage });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create Char Dham Package
export const createCharDhamPackage = async (req, res) => {
  try {
    const {
      title,
      overview,
      duration,
      maxAltitude,
      bestTime,
      pricing,
      packageInfo,
      inclusions,
      exclusions,
      whatToCarry,
      fitnessRequired,
      additionalServices,
      itinerary,
      templeInfo,
      availableBatches,
      extraInfo
    } = req.body;

    // Handle file uploads
    const cardImage = req.files?.cardImage?.[0]?.path;
    const gallery = req.files?.gallery?.map(file => file.path) || [];
    const pdfFiles = req.files?.pdf?.map(file => file.path) || [];

    const newPackage = new CharDham({
      title,
      overview,
      cardImage,
      gallery,
      pdfFiles,
      duration,
      maxAltitude,
      bestTime,
      pricing,
      packageInfo,
      inclusions,
      exclusions,
      whatToCarry,
      fitnessRequired,
      additionalServices,
      itinerary,
      templeInfo,
      availableBatches,
      extraInfo,
      status: "Draft"
    });

    await newPackage.save();
    res.status(201).json({ success: true, data: newPackage });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update Char Dham Package
export const updateCharDhamPackage = async (req, res) => {
  try {
    const {
      title,
      overview,
      duration,
      maxAltitude,
      bestTime,
      pricing,
      packageInfo,
      inclusions,
      exclusions,
      whatToCarry,
      fitnessRequired,
      additionalServices,
      itinerary,
      templeInfo,
      availableBatches,
      extraInfo,
      status
    } = req.body;

    const charDhamPackage = await CharDham.findById(req.params.id);
    if (!charDhamPackage) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }

    // Handle file uploads
    if (req.files) {
      if (req.files.cardImage?.[0]) {
        charDhamPackage.cardImage = req.files.cardImage[0].path;
      }
      if (req.files.gallery) {
        charDhamPackage.gallery = [...charDhamPackage.gallery, ...req.files.gallery.map(file => file.path)];
      }
      if (req.files.pdf) {
        charDhamPackage.pdfFiles = [...charDhamPackage.pdfFiles, ...req.files.pdf.map(file => file.path)];
      }
    }

    // Update other fields
    Object.assign(charDhamPackage, {
      title,
      overview,
      duration,
      maxAltitude,
      bestTime,
      pricing,
      packageInfo,
      inclusions,
      exclusions,
      whatToCarry,
      fitnessRequired,
      additionalServices,
      itinerary,
      templeInfo,
      availableBatches,
      extraInfo,
      status
    });

    await charDhamPackage.save();
    res.status(200).json({ success: true, data: charDhamPackage });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete Char Dham Package
export const deleteCharDhamPackage = async (req, res) => {
  try {
    const charDhamPackage = await CharDham.findById(req.params.id);
    if (!charDhamPackage) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }

    await charDhamPackage.remove();
    res.status(200).json({ success: true, message: "Package deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}; 