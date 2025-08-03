import mongoose from "mongoose";
import slugify from "slugify";
import Package from "../models/Package.js";

const MONGO_URI = "mongodb+srv://adarsh00761:yba81TcPM85YGMUs@cluster0.0nhmn.mongodb.net/Trippy?retryWrites=true&w=majority&appName=Cluster0"; // <-- Update this to your actual DB name

async function updateSlugs() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const packages = await Package.find({});
  for (const pkg of packages) {
    if (!pkg.slug) {
      pkg.slug = slugify(pkg.name, { lower: true, strict: true, locale: "en" });
      try {
        await pkg.save();
        console.log(`Updated slug for: ${pkg.name} -> ${pkg.slug}`);
      } catch (err) {
        console.error(`Failed to update slug for: ${pkg.name} | Error: ${err.message}`);
      }
    }
  }

  await mongoose.disconnect();
  console.log("All slugs updated!");
}

updateSlugs(); 