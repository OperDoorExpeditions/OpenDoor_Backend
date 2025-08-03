import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from './cloudinaryConfig.js';

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'packages',
    allowed_formats: ['jpg', 'png', 'pdf'],
  },
});

const upload = multer({ storage });

export default upload;
