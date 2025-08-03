import express from "express";
import {
  createOffer,
  getOffers,
  getOfferById,
  updateOffer,
  deleteOffer,
  validateOffer,
  redeemOffer
} from "../controllers/offerController.js";

const router = express.Router();

// Create offer
router.post("/", createOffer);

// Get all offers with optional filters
router.get("/", getOffers);

// Get offer by ID
router.get("/:id", getOfferById);

// Update offer
router.put("/:id", updateOffer);

// Delete offer
router.delete("/:id", deleteOffer);

// Validate offer
router.post("/validate", validateOffer);

// Redeem offer
router.post("/redeem", redeemOffer);

export default router; 