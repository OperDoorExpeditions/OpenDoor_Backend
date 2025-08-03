import multer from 'multer';
import multerS3 from 'multer-s3';
import s3 from "../config/s3.js";
import dotenv from "dotenv";
dotenv.config();

// MIME types
const MIME_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
  pdf: ['application/pdf'],
  doc: [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

const BUCKET_NAME = 'trippy-india-uploads';

// ✅ Fix: Remove or avoid ACL completely
export const getStorage = (folderName) =>
  multerS3({
    s3,
    bucket: BUCKET_NAME,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    // ❌ No `acl` field at all
    key: (req, file, cb) => {
      cb(null, `${folderName}/${Date.now()}-${file.originalname}`);
    },
  });

// File filter
const getFileFilter = (allowedTypes) => (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error(`Only ${allowedTypes.join(', ')} files are allowed.`), false);
};

// Uploaders
export const uploadImage = multer({
  storage: getStorage('images'),
  fileFilter: getFileFilter(MIME_TYPES.image),
});

export const uploadPDF = multer({
  storage: getStorage('pdfs'),
  fileFilter: getFileFilter(MIME_TYPES.pdf),
});

export const uploadDoc = multer({
  storage: getStorage('docs'),
  fileFilter: getFileFilter(MIME_TYPES.doc),
});

export const uploadCharDhamImage = multer({
  storage: getStorage('chardham'),
  fileFilter: getFileFilter(MIME_TYPES.image),
});
