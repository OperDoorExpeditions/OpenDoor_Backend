import Blog from "../models/Blog.js";
import slugify from "slugify";

// Create Blog
export const createBlog = async (req, res) => {
  try {
    const { title, content, excerpt, author, tags, metaTitle, metaDescription, isPublished } = req.body;

    // Parse tags if it's a JSON string
    let parsedTags = tags;
    if (typeof tags === 'string') {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        parsedTags = tags.split(',').map(tag => tag.trim());
      }
    }

    // Slug create karo
    const slug = slugify(title, { lower: true, strict: true });

    // Check slug exists
    const existingBlog = await Blog.findOne({ slug });
    if (existingBlog) {
      return res.status(400).json({ success: false, message: "Slug already exists" });
    }

    // S3 Image URL
    const coverImage = req.file?.location;

    const newBlog = new Blog({
      title,
      slug,
      content,
      excerpt,
      coverImage,
      author,
      tags: parsedTags,
      metaTitle,
      metaDescription,
      isPublished,
      publishedAt: isPublished ? new Date() : null,
    });

    await newBlog.save();
    res.status(201).json({ success: true, blog: newBlog });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Blog creation failed", error: error.message });
  }
};

// Get All Blogs
export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch blogs" });
  }
};

// Get Blog by Slug
export const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
    res.status(200).json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch blog" });
  }
};

// Update Blog
export const updateBlog = async (req, res) => {
  try {
    const updates = req.body;
    const slug = req.params.slug;

    // Parse tags if it's a JSON string
    if (updates.tags && typeof updates.tags === 'string') {
      try {
        updates.tags = JSON.parse(updates.tags);
      } catch (e) {
        updates.tags = updates.tags.split(',').map(tag => tag.trim());
      }
    }

    if (req.file) {
      updates.coverImage = req.file.location;
    }

    // Handle publishedAt
    if (updates.isPublished !== undefined) {
      updates.publishedAt = updates.isPublished ? new Date() : null;
    }

    const updatedBlog = await Blog.findOneAndUpdate({ slug }, updates, { new: true });
    if (!updatedBlog) return res.status(404).json({ success: false, message: "Blog not found" });

    res.status(200).json({ success: true, blog: updatedBlog });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update blog" });
  }
};

// Delete Blog
export const deleteBlog = async (req, res) => {
  try {
    const slug = req.params.slug;
    const deletedBlog = await Blog.findOneAndDelete({ slug });
    if (!deletedBlog) return res.status(404).json({ success: false, message: "Blog not found" });
    res.status(200).json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete blog" });
  }
};