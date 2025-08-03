import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Create storage for customer avatars
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "customer-avatars",
    allowed_formats: ["jpg", "jpeg", "png"],
    transformation: [{ width: 400, height: 400, crop: "fill" }]
  }
});

// Create upload middleware
export const upload = multer({
  storage
}); 