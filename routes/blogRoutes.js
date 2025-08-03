import express from "express";
import {
  createBlog,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
  getAllBlogs
} from "../controllers/blogController.js";

import { uploadImage } from "../middlewares/upload.js";

const router = express.Router();

// 🌐 Public routes
router.get("/", getAllBlogs);
router.get("/:slug", getBlogBySlug);

// 🛠️ Admin routes
router.post("/", uploadImage.single("coverImage"), createBlog);
router.put("/:slug", uploadImage.single("coverImage"), updateBlog);
router.delete("/:slug", deleteBlog);

export default router;