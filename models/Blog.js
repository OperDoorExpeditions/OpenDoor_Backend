import mongoose from "mongoose";

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true, lowercase: true },
  content: { type: String, required: true },
  excerpt: String,
  coverImage: String,
  author: String,
  tags: [String],
  metaTitle: String,
  metaDescription: String,
  isPublished: { type: Boolean, default: false },
  publishedAt: Date,
}, { timestamps: true });

export default mongoose.model("Blog", blogSchema); 
