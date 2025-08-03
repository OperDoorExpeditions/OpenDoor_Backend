import express from "express";
import { uploadCharDhamImage, uploadPDF } from "../middlewares/upload.js";
import {
  getCharDhamPackages,
  getCharDhamPackage,
  createCharDhamPackage,
  updateCharDhamPackage,
  deleteCharDhamPackage
} from "../controllers/charDhamController.js";

const router = express.Router();

// Get all and single Char Dham packages
router.get("/", getCharDhamPackages);
router.get("/:id", getCharDhamPackage);

// Create and update with image & PDF uploads
router.post(
  "/",
  uploadCharDhamImage.single("image"),
  uploadPDF.single("pdf"),
  createCharDhamPackage
);

router.put(
  "/:id",
  uploadCharDhamImage.single("image"),
  uploadPDF.single("pdf"),
  updateCharDhamPackage
);

// Delete
router.delete("/:id", deleteCharDhamPackage);

export default router;
