import Package from "../models/Package.js"
import Category from "../models/Category.js"
import mongoose from "mongoose"

// Helper function to parse array data
const parseArrayData = (data) => {
  if (!data) return []

  // If data is a string, try to parse it as JSON first
  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data)
      return parseArrayData(parsed)
    } catch (e) {
      return data
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
    }
  }

  // If data is already an array
  if (Array.isArray(data)) {
    return data.map((item) => {
      if (typeof item === "object" && item !== null) {
        // For whatToCarry
        if ("item" in item) return { item: item.item }
        // For trekInfo
        if ("title" in item && "value" in item) return { title: item.title, value: item.value }
        // For batchDates
        if ("startDate" in item && "endDate" in item)
          return {
            startDate: item.startDate,
            endDate: item.endDate,
            price: item.price || "",
            availability: item.availability ?? true,
          }
        // For additionalServices
        if ("name" in item && "price" in item)
          return {
            name: item.name,
            description: item.description || "",
            price: item.price,
            isOptional: item.isOptional ?? true,
          }
        // For faq
        if ("question" in item && "answer" in item)
          return {
            question: item.question,
            answer: item.answer,
          }
        return item
      }
      return item
    })
  }

  return []
}

// Helper function to parse boolean values
const parseBoolean = (value) => {
  if (typeof value === "boolean") return value
  if (typeof value === "string") {
    const trimmed = value.trim().toLowerCase()
    return trimmed === "true" || trimmed === "1"
  }
  return false
}

// Create Package
export const createPackage = async (req, res) => {
  try {
    const packageData = req.body

    // Validate required fields
    const requiredFields = [
      'name',
      'description',
      'overview',
      'duration',
      'originalPrice',
      'location',
      'category',
      'maxParticipants'
    ]

    const missingFields = requiredFields.filter(field => !packageData[field])
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Missing required fields: ${missingFields.join(', ')}` 
      })
    }

    // Validate category
    if (!mongoose.Types.ObjectId.isValid(packageData.category.trim())) {
      return res.status(400).json({ success: false, message: "Invalid category ID" })
    }

    const categoryExists = await Category.findById(packageData.category.trim())
    if (!categoryExists) {
      return res.status(400).json({ success: false, message: "Category not found" })
    }

    // Parse itinerary
    let parsedItinerary = []
    try {
      if (typeof packageData.itinerary === "string") {
        parsedItinerary = JSON.parse(packageData.itinerary)
      } else if (Array.isArray(packageData.itinerary)) {
        parsedItinerary = packageData.itinerary
      }

      if (parsedItinerary.length > 0 && typeof parsedItinerary[0] === "string") {
        parsedItinerary = JSON.parse(parsedItinerary[0])
      }
    } catch (error) {
      console.error("Error parsing itinerary:", error)
      parsedItinerary = []
    }

    // Process itinerary with defaults
    parsedItinerary = Array.isArray(parsedItinerary)
      ? parsedItinerary.map((day, index) => ({
          day: day.day || index + 1,
          title: day.title || "Untitled Day",
          description: day.description || "No description provided.",
        }))
      : []

    // Process images and PDF
    const images = {
      cardImage: req.files?.cardImage?.[0]?.path || "",
      trekMap: req.files?.trekMap?.[0]?.path || "",
      gallery: req.files?.gallery ? req.files.gallery.map((file) => file.path) : [],
    }
    const pdf = req.files?.pdf ? req.files.pdf.map((file) => file.path) : []

    // Create new package
    const newPackage = new Package({
      name: packageData.name.trim(),
      description: packageData.description.trim(),
      overview: packageData.overview.trim(),
      duration: packageData.duration.trim(),
      originalPrice: packageData.originalPrice,
      offerPrice: packageData.offerPrice,
      advancePayment: packageData.advancePayment,
      location: packageData.location.trim(),
      category: packageData.category.trim(),
      inclusions: parseArrayData(packageData.inclusions),
      exclusions: parseArrayData(packageData.exclusions),
      itinerary: parsedItinerary,
      maxParticipants: packageData.maxParticipants.trim(),
      isActive: parseBoolean(packageData.isActive),
      isFeatured: parseBoolean(packageData.isFeatured),
      startDate: packageData.startDate,
      endDate: packageData.endDate,
      howToReach: parseArrayData(packageData.howToReach),
      fitnessRequired: parseArrayData(packageData.fitnessRequired),
      cancellationPolicy: parseArrayData(packageData.cancellationPolicy),
      whatToCarry: parseArrayData(packageData.whatToCarry),
      trekInfo: parseArrayData(packageData.trekInfo),
      batchDates: parseArrayData(packageData.batchDates),
      additionalServices: parseArrayData(packageData.additionalServices),
      faq: parseArrayData(packageData.faq),
      images,
      pdf,
    })

    await newPackage.save()
    res.status(201).json({ success: true, data: newPackage })
  } catch (error) {
    console.error("Error creating package:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Get All Packages
export const getPackages = async (req, res) => {
  try {
    const { category, isActive, isFeatured } = req.query
    const query = {}

    if (category) {
      query.category = category
    }
    if (isActive !== undefined) {
      query.isActive = parseBoolean(isActive)
    }
    if (isFeatured !== undefined) {
      query.isFeatured = parseBoolean(isFeatured)
    }

    const packages = await Package.find(query).populate("category")
    res.status(200).json({ success: true, data: packages })
  } catch (error) {
    console.error("Error getting packages:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Get Package By ID
export const getPackageById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" })
    }

    const packageData = await Package.findById(req.params.id).populate("category")

    if (!packageData) {
      return res.status(404).json({ success: false, message: "Package not found" })
    }

    res.status(200).json({ success: true, data: packageData })
  } catch (error) {
    console.error("Error getting package by ID:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Update Package
export const updatePackage = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" })
    }

    const packageData = req.body
    const existingPackage = await Package.findById(req.params.id)

    if (!existingPackage) {
      return res.status(404).json({ success: false, message: "Package not found" })
    }

    // Validate category if being updated
    if (packageData.category) {
      if (!mongoose.Types.ObjectId.isValid(packageData.category.trim())) {
        return res.status(400).json({ success: false, message: "Invalid category ID" })
      }
      const categoryExists = await Category.findById(packageData.category.trim())
      if (!categoryExists) {
        return res.status(400).json({ success: false, message: "Category not found" })
      }
    }

    // Process images and PDF
    const images = {
      cardImage: req.files?.cardImage?.[0]?.path || existingPackage.images.cardImage,
      trekMap: req.files?.trekMap?.[0]?.path || existingPackage.images.trekMap,
      gallery: req.files?.gallery 
        ? [...existingPackage.images.gallery, ...req.files.gallery.map((file) => file.path)]
        : existingPackage.images.gallery,
    }
    const pdf = req.files?.pdf 
      ? [...existingPackage.pdf, ...req.files.pdf.map((file) => file.path)]
      : existingPackage.pdf

    // Update package
    const updatedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      {
        ...packageData,
        images,
        pdf,
        inclusions: packageData.inclusions ? parseArrayData(packageData.inclusions) : existingPackage.inclusions,
        exclusions: packageData.exclusions ? parseArrayData(packageData.exclusions) : existingPackage.exclusions,
        itinerary: packageData.itinerary ? parseArrayData(packageData.itinerary) : existingPackage.itinerary,
        howToReach: packageData.howToReach ? parseArrayData(packageData.howToReach) : existingPackage.howToReach,
        fitnessRequired: packageData.fitnessRequired ? parseArrayData(packageData.fitnessRequired) : existingPackage.fitnessRequired,
        cancellationPolicy: packageData.cancellationPolicy ? parseArrayData(packageData.cancellationPolicy) : existingPackage.cancellationPolicy,
        whatToCarry: packageData.whatToCarry ? parseArrayData(packageData.whatToCarry) : existingPackage.whatToCarry,
        trekInfo: packageData.trekInfo ? parseArrayData(packageData.trekInfo) : existingPackage.trekInfo,
        batchDates: packageData.batchDates ? parseArrayData(packageData.batchDates) : existingPackage.batchDates,
        additionalServices: packageData.additionalServices ? parseArrayData(packageData.additionalServices) : existingPackage.additionalServices,
        faq: packageData.faq ? parseArrayData(packageData.faq) : existingPackage.faq,
        isActive: packageData.isActive !== undefined ? parseBoolean(packageData.isActive) : existingPackage.isActive,
        isFeatured: packageData.isFeatured !== undefined ? parseBoolean(packageData.isFeatured) : existingPackage.isFeatured,
      },
      { new: true, runValidators: true }
    )

    res.status(200).json({ success: true, data: updatedPackage })
  } catch (error) {
    console.error("Error updating package:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Delete Package
export const deletePackage = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" })
    }

    const packageData = await Package.findByIdAndDelete(req.params.id)

    if (!packageData) {
      return res.status(404).json({ success: false, message: "Package not found" })
    }

    res.status(200).json({ success: true, message: "Package deleted successfully" })
  } catch (error) {
    console.error("Error deleting package:", error)
    res.status(500).json({ success: false, error: error.message })
  }
}

// Get Categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
    res.status(200).json({ success: true, data: categories })
  } catch (error) {
    console.error("Error getting categories:", error)
    res.status(500).json({ success: false, error: error.message })
  }
} 