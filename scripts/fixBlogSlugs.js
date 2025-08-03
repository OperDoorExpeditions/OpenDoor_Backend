import mongoose from "mongoose";
import Blog from "../models/Blog.js";
import slugify from "slugify";
import "dotenv/config";

// Helper to generate SEO-friendly slug
const generateSlug = (title) => slugify(title, { lower: true, strict: true });

// Helper to generate unique slug
const generateUniqueSlug = async (title, excludeId = null) => {
  let slug = generateSlug(title);
  let counter = 1;
  let uniqueSlug = slug;
  
  // Check if slug already exists, excluding current blog if updating
  const query = { slug: uniqueSlug };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  while (await Blog.findOne(query)) {
    uniqueSlug = `${slug}-${counter}`;
    counter++;
    query.slug = uniqueSlug;
  }
  
  return uniqueSlug;
};

const fixBlogSlugs = async () => {
  try {
    // Connect to MongoDB using the same URI as the main app
    await mongoose.connect(process.env.MONGO_URI, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    console.log("Connected to MongoDB");

    // Find all blogs with null or empty slugs
    const blogsWithNullSlugs = await Blog.find({ 
      $or: [
        { slug: null },
        { slug: "" },
        { slug: { $exists: false } }
      ]
    });

    console.log(`Found ${blogsWithNullSlugs.length} blogs with null/empty slugs`);

    // Fix each blog
    for (const blog of blogsWithNullSlugs) {
      if (blog.title) {
        const newSlug = await generateUniqueSlug(blog.title, blog._id);
        blog.slug = newSlug;
        await blog.save();
        console.log(`Fixed blog "${blog.title}" with slug: ${newSlug}`);
      } else {
        console.log(`Blog with ID ${blog._id} has no title, skipping...`);
      }
    }

    // Find and fix duplicate slugs
    const duplicateSlugs = await Blog.aggregate([
      {
        $group: {
          _id: "$slug",
          count: { $sum: 1 },
          blogs: { $push: "$$ROOT" }
        }
      },
      {
        $match: {
          count: { $gt: 1 }
        }
      }
    ]);

    console.log(`Found ${duplicateSlugs.length} duplicate slug groups`);

    for (const group of duplicateSlugs) {
      const blogs = group.blogs;
      // Keep the first blog as is, update the rest
      for (let i = 1; i < blogs.length; i++) {
        const blog = blogs[i];
        if (blog.title) {
          const newSlug = await generateUniqueSlug(blog.title, blog._id);
          blog.slug = newSlug;
          await Blog.findByIdAndUpdate(blog._id, { slug: newSlug });
          console.log(`Fixed duplicate slug for blog "${blog.title}" with new slug: ${newSlug}`);
        }
      }
    }

    console.log("Blog slug fixing completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error fixing blog slugs:", error);
    process.exit(1);
  }
};

fixBlogSlugs(); 