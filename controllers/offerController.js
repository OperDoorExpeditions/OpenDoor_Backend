import Offer from "../models/Offer.js";
import mongoose from "mongoose";

// Create Offer
export const createOffer = async (req, res) => {
  try {
    const offerData = req.body;

    // Validate dates
    const startDate = new Date(offerData.startDate);
    const endDate = new Date(offerData.endDate);
    if (startDate >= endDate) {
      return res.status(400).json({ success: false, message: "Start date must be before end date" });
    }

    const newOffer = new Offer({
      ...offerData,
      code: offerData.code.toUpperCase()
    });

    await newOffer.save();
    res.status(201).json({ success: true, data: newOffer });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Offer code already exists" });
    }
    console.error("Error creating offer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get All Offers
export const getOffers = async (req, res) => {
  try {
    const { status, validFor } = req.query;
    const query = { isActive: true };

    if (status) query.status = status;
    if (validFor) query.validFor = validFor;

    const offers = await Offer.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: offers });
  } catch (error) {
    console.error("Error getting offers:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Offer by ID
export const getOfferById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid offer ID" });
    }

    const offer = await Offer.findById(id);
    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    res.status(200).json({ success: true, data: offer });
  } catch (error) {
    console.error("Error getting offer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update Offer
export const updateOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid offer ID" });
    }

    // Validate dates if provided
    if (updateData.startDate && updateData.endDate) {
      const startDate = new Date(updateData.startDate);
      const endDate = new Date(updateData.endDate);
      if (startDate >= endDate) {
        return res.status(400).json({ success: false, message: "Start date must be before end date" });
      }
    }

    const offer = await Offer.findById(id);
    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
    }

    Object.assign(offer, updateData);
    await offer.save();

    res.status(200).json({ success: true, data: offer });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Offer code already exists" });
    }
    console.error("Error updating offer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete Offer
export const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid offer ID" });
    }

    const offer = await Offer.findById(id);
    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found" });
    }

    offer.isActive = false;
    await offer.save();

    res.status(200).json({ success: true, message: "Offer deleted successfully" });
  } catch (error) {
    console.error("Error deleting offer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Validate Offer
export const validateOffer = async (req, res) => {
  try {
    const { code, amount } = req.body;

    if (!code || !amount) {
      return res.status(400).json({ success: false, message: "Offer code and amount are required" });
    }

    const offer = await Offer.findOne({ 
      code: code.toUpperCase(),
      isActive: true,
      status: "Active"
    });

    if (!offer) {
      return res.status(404).json({ success: false, message: "Invalid or expired offer code" });
    }

    // Check if offer has reached maximum uses
    if (offer.maxUses !== null && offer.totalUses >= offer.maxUses) {
      return res.status(400).json({ success: false, message: "Offer has reached maximum uses" });
    }

    // Check minimum booking amount
    if (parseFloat(amount) < parseFloat(offer.minBooking)) {
      return res.status(400).json({ 
        success: false, 
        message: `Minimum booking amount of ${offer.minBooking} required` 
      });
    }

    // Calculate discount
    const discount = parseFloat(offer.discount);
    const finalAmount = parseFloat(amount) - discount;

    res.status(200).json({
      success: true,
      data: {
        offer,
        discount,
        finalAmount
      }
    });
  } catch (error) {
    console.error("Error validating offer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Redeem Offer
export const redeemOffer = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: "Offer code is required" });
    }

    const offer = await Offer.findOne({ 
      code: code.toUpperCase(),
      isActive: true,
      status: "Active"
    });

    if (!offer) {
      return res.status(404).json({ success: false, message: "Invalid or expired offer code" });
    }

    // Check if offer has reached maximum uses
    if (offer.maxUses !== null && offer.totalUses >= offer.maxUses) {
      return res.status(400).json({ success: false, message: "Offer has reached maximum uses" });
    }

    // Update offer usage
    offer.totalUses += 1;
    offer.redemptions += 1;
    await offer.save();

    res.status(200).json({
      success: true,
      message: "Offer redeemed successfully",
      data: offer
    });
  } catch (error) {
    console.error("Error redeeming offer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}; 