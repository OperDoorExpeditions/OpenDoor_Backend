import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from "dotenv";
dotenv.config();
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload file to Cloudinary
export const uploadToCloudinary = async (file, folder) => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: folder,
      resource_type: "raw",
    });
    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload file to Cloudinary");
  }
};

export const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    const baseName = file.originalname.replace(/\.[^/.]+$/, "");
    const ext = file.originalname.split('.').pop();
    const timestamp = Date.now();
    return {
      folder: 'trippy-resumes',
      resource_type: 'raw',
      allowed_formats: ['pdf', 'doc', 'docx'],
      public_id: `${baseName}-${timestamp}.${ext}`,
    };
  },
});  

export default cloudinary;
