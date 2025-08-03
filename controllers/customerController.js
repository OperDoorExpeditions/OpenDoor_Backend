import Customer from "../models/Customer.js";
import { sendOTP } from "../utils/messageCentral.js";
import { uploadImage } from "../middlewares/upload.js";
import fs from 'fs';
import path from 'path';
import Booking from '../models/Booking.js';
import jwt from 'jsonwebtoken';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 10000000).toString();
};

// Send OTP for Registration
export const sendRegistrationOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ phone });

    if (existingCustomer) {
      return res.status(400).json({ 
        success: false, 
        message: "Phone number already registered" 
      });
    }

    const otp = generateOTP();
    
    // Send OTP using Message Central
    const otpResponse = await sendOTP(phone);
    
    if (!otpResponse.success) {
      return res.status(500).json({ 
        success: false, 
        message: "Failed to send OTP",
        error: otpResponse.error
      });
    }

    // Generate customer ID
    const customerId = `C-${Math.floor(1000 + Math.random() * 9000)}`;

    // Save OTP details temporarily
    const customer = new Customer({
      customerId,
      phone,
      otp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes expiry
      status: "Pending",
      verificationId: otpResponse.data.data.verificationId // Store verification ID
    });

    await customer.save();

    res.status(200).json({ 
      success: true, 
      message: "OTP sent successfully",
      customerId: customer._id
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Verify OTP and Complete Registration
export const verifyOTPAndRegister = async (req, res) => {
  try {
    const { customerId: tempCustomerId, otp } = req.body;

    const customer = await Customer.findById(tempCustomerId);
    if (!customer) {
      return res.status(404).json({ 
        success: false, 
        message: "Customer not found" 
      });
    }

    if (!customer.verificationId) {
      return res.status(400).json({ 
        success: false, 
        message: "Verification session expired. Please request a new OTP." 
      });
    }

    if (new Date() > customer.otpExpiresAt) {
      return res.status(400).json({ 
        success: false, 
        message: "OTP has expired" 
      });
    }

    // Update customer with verified status
    customer.isVerified = true;
    customer.status = "Active";
    customer.otp = undefined;
    customer.otpExpiresAt = undefined;
    customer.verificationId = undefined;

    await customer.save();

    // Generate token
    const token = generateToken(customer._id);

    res.status(200).json({ 
      success: true, 
      message: "Registration successful. Please complete your profile.",
      data: {
        _id: customer._id,
        customerId: customer.customerId,
        name: customer.name,
        phone: customer.phone,
        location: customer.location,
        avatar: customer.avatar,
        status: customer.status,
        token
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update Customer Profile
export const updateCustomerProfile = async (req, res) => {
  try {
    const customerId = req.params.id;
    const { name, email, location, notes, tags } = req.body; // ✅ include email

    console.log('Starting profile update:', {
      customerId,
      hasFile: !!req.file,
      bodyFields: Object.keys(req.body)
    });

    // 🔍 Find customer
    const customer = await Customer.findById(customerId);
    if (!customer) {
      console.log('Customer not found:', customerId);
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    // 📷 Handle avatar upload (S3)
    if (req.file && req.file.location) {
      console.log('Avatar uploaded to S3:', req.file.location);
      customer.avatar = req.file.location;
    }

    // 🛠️ Dynamically update fields if present
    if (name) customer.name = name;
    if (email) customer.email = email;
    if (location) customer.location = location;
    if (notes) customer.notes = notes;
    if (tags) customer.tags = tags;

    console.log('Updated customer fields:', {
      name, email, location, notes, tags
    });

    await customer.save();

    console.log('✅ Customer profile updated successfully');

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        _id: customer._id,
        customerId: customer.customerId,
        name: customer.name,
        email: customer.email, // ✅ include this in response
        phone: customer.phone,
        location: customer.location,
        avatar: customer.avatar,
        notes: customer.notes,
        tags: customer.tags,
        status: customer.status,
        totalBookings: customer.totalBookings,
        totalSpent: customer.totalSpent,
        lastBooking: customer.lastBooking,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ Profile Update Error:', {
      message: error.message,
      stack: error.stack,
      code: error.code,
      type: error.name
    });

    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message
    });
  }
};

// Admin Routes
export const getCustomers = async (req, res) => {
  try {
    const DEFAULT_AVATAR_URL = "https://ui-avatars.com/api/?name=User";
    const customers = await Customer.find()
      .populate({
        path: 'bookings',
        populate: {
          path: 'package',
          select: 'name description duration location'
        }
      })
      .sort({ createdAt: -1 });

    // Always include avatar field, use default if missing
    const data = customers.map(c => ({
      _id: c._id,
      customerId: c.customerId,
      name: c.name,
      phone: c.phone,
      email: c.email,
      location: c.location,
      avatar: c.avatar && c.avatar !== "" ? c.avatar : DEFAULT_AVATAR_URL,
      status: c.status,
      tags: c.tags,
      bookings: c.bookings,
      totalBookings: c.totalBookings,
      totalSpent: c.totalSpent,
      isVerified: c.isVerified,
      createdBy: c.createdBy,
      wishlist: c.wishlist,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }));

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate({
        path: 'bookings',
        populate: {
          path: 'package',
          select: 'name description duration location'
        }
      });
      
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update createCustomer to use new upload function
export const createCustomer = async (req, res) => {
  try {
    console.log("📸 Avatar Upload Request:", req.file); // 🟢 Debug req.file

    const { name, phone, location, notes, tags, status = "Active" } = req.body;

    // Customer exist check
    const existingCustomer = await Customer.findOne({ phone });
    if (existingCustomer) {
      return res.status(400).json({ 
        success: false, 
        message: "Phone number already registered" 
      });
    }

    // Generate customer ID
    const customerId = `C-${Math.floor(1000 + Math.random() * 9000)}`;

    // Avatar upload check
    let avatarUrl = null;
    if (req.file && req.file.location) {
      avatarUrl = req.file.location; // 🟢 S3 storage provides `location`
    } else {
      console.log("⚠️ Avatar not uploaded! req.file is undefined.");
    }

    const newCustomer = new Customer({
      customerId,
      name,
      phone,
      location,
      avatar: avatarUrl,
      notes,
      tags,
      status,
      isVerified: true,
      createdBy: "Admin",
    });

    await newCustomer.save();
    res.status(201).json({ 
      success: true, 
      message: "Customer registered successfully by admin",
      data: newCustomer 
    });
  } catch (error) {
    console.error("❌ Error in createCustomer:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      notes,
      tags,
      status
    } = req.body;

    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ 
        success: false, 
        message: "Customer not found" 
      });
    }

    // Handle avatar upload (S3)
    if (req.file && req.file.location) {
      customer.avatar = req.file.location;
    }

    // Update other fields
    Object.assign(customer, {
      name,
      phone,
      location,
      notes,
      tags,
      status
    });

    await customer.save();
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete Customer
export const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    
    await Customer.deleteOne({ _id: req.params.id });
    res.status(200).json({ success: true, message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Send OTP for Login
export const sendLoginOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    const customer = await Customer.findOne({ phone });
    if (!customer) {
      return res.status(404).json({ 
        success: false, 
        message: "Customer not found. Please register first." 
      });
    }

    const otp = generateOTP();
    
    // Send OTP using Message Central
    const otpResponse = await sendOTP(phone);
    
    if (!otpResponse.success) {
      return res.status(500).json({ 
        success: false, 
        message: "Failed to send OTP",
        error: otpResponse.error
      });
    }

    // Update customer with OTP details
    customer.otp = otp;
    customer.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
    customer.verificationId = otpResponse.data.data.verificationId; // Store verification ID

    await customer.save();

    res.status(200).json({ 
      success: true, 
      message: "OTP sent successfully",
      customerId: customer._id,
      _id: customer._id
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Verify Login OTP
export const verifyLoginOTP = async (req, res) => {
  try {
    const { customerId, otp } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ 
        success: false, 
        message: "Customer not found" 
      });
    }

    if (!customer.verificationId) {
      return res.status(400).json({ 
        success: false, 
        message: "Verification session expired. Please request a new OTP." 
      });
    }

    if (new Date() > customer.otpExpiresAt) {
      return res.status(400).json({ 
        success: false, 
        message: "OTP has expired" 
      });
    }

    // Clear OTP details after successful verification
    customer.otp = undefined;
    customer.otpExpiresAt = undefined;
    customer.verificationId = undefined;

    await customer.save();

    // Generate token
    const token = generateToken(customer._id);

    res.status(200).json({ 
      success: true, 
      message: "Login successful",
      data: {
        _id: customer._id,
        customerId: customer.customerId,
        name: customer.name,
        phone: customer.phone,
        location: customer.location,
        avatar: customer.avatar,
        status: customer.status,
        token,
        totalBookings: customer.totalBookings,
        totalSpent: customer.totalSpent,
        lastBooking: customer.lastBooking,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Customer's Own Profile
export const getCustomerProfile = async (req, res) => {
  try {
    // Clean the ID by removing any whitespace or newlines
    const customerId = req.params.id.trim();
    
    const customer = await Customer.findById(customerId)
      .populate({
        path: 'bookings',
        populate: {
          path: 'package',
          select: 'name description duration location'
        }
      });
    
    if (!customer) {
      return res.status(404).json({ 
        success: false, 
        message: "Customer not found" 
      });
    }

    // Return profile information with bookings
    const profileData = {
      customerId: customer.customerId,
      name: customer.name,
      phone: customer.phone,
      location: customer.location,
      avatar: customer.avatar,
      status: customer.status,
      totalBookings: customer.totalBookings,
      totalSpent: customer.totalSpent,
      lastBooking: customer.lastBooking,
      createdAt: customer.createdAt,
      bookings: customer.bookings // Include bookings in response
    };

    res.status(200).json({ 
      success: true, 
      data: profileData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: "Error fetching customer profile",
      error: error.message 
    });
  }
};

// Get Payments for a Customer
export const getPaymentsForCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;
    const bookings = await Booking.find({ customer: customerId, paymentStatus: 'Paid' })
      .select('bookingId amount advance paymentId paymentStatus paymentDate package')
      .populate('package', 'name');

    if (!bookings || bookings.length === 0) {
      return res.status(200).json({ success: true, message: "No payments found for this customer", data: [] });
    }

    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get Wishlist for a Customer
export const getWishlistForCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;
    const customer = await Customer.findById(customerId).populate({
      path: 'wishlist',
      select: 'name slug originalPrice offerPrice images.cardImage duration'
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    res.status(200).json({ success: true, data: customer.wishlist || [] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};