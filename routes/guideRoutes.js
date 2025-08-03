import express from "express";
import {
  createGuide,
  getGuides,
  getGuideById,
  updateGuide,
  deleteGuide,
  updateGuideStatus,
  assignPackageToGuide
} from "../controllers/guideController.js";

import { uploadImage } from "../middlewares/upload.js";

const router = express.Router();

// Guide Routes
router.post("/", uploadImage.single("file"), createGuide);
router.put("/:id", uploadImage.single("file"), updateGuide);
router.get("/", getGuides);
router.get("/:id", getGuideById);
router.delete("/:id", deleteGuide);
router.patch("/:id/status", updateGuideStatus);
router.post("/:id/assign", assignPackageToGuide);

export default router;
