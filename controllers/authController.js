const axios = require("axios");
const jwt = require("jsonwebtoken");
const User = require("../modal/User"); // Import User model
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not set in environment variables");
}

const CUSTOMER_ID = process.env.CUSTOMER_ID || "C-01D16034223D432";
const AUTH_TOKEN = process.env.AUTH_TOKEN || "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJDLTAxRDE2MDM0MjIzRDQzMiIsImlhdCI6MTc0MTYxMzQzOCwiZXhwIjoxODk5MjkzNDM4fQ.-B0BM0-eXrsAhuTy4-4t2P4SNhC8f2o8NVsE8UVZxtkADI4x0WGz42kZVwxhPeSVPvb5mcxLMdxjUdkF4gQ__Q";
const BASE_URL = "https://cpaas.messagecentral.com/verification/v3";

// 🔹 Send OTP
exports.sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: "Phone number is required" });

    const response = await axios.post(
      `${BASE_URL}/send`,
      {},
      {
        params: {
          countryCode: 91,
          customerId: CUSTOMER_ID,
          flowType: "SMS",
          mobileNumber: phone,
        },
        headers: {
          authToken: AUTH_TOKEN,
          "Content-Type": "application/json",
        },
      }
    );

    res.json({ message: "OTP sent successfully", response: response.data });
  } catch (error) {
    console.error("Error sending OTP:", error.response?.data || error.message);
    res.status(500).json({
      error: "Failed to send OTP",
      details: error.response?.data || error.message,
    });
  }
};

// 🔹 Verify OTP & Create User
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, verificationId, code } = req.body;
    if (!phone || !verificationId || !code) {
      return res.status(400).json({ error: "Phone, verificationId, and OTP code are required" });
    }

    // ✅ Call the OTP verification API
    const response = await axios.get(`${BASE_URL}/validateOtp`, {
      params: {
        countryCode: 91,
        mobileNumber: phone,
        verificationId,
        customerId: CUSTOMER_ID,
        code,
      },
      headers: {
        authToken: AUTH_TOKEN,
      },
    });

    console.log("OTP Verification Response:", JSON.stringify(response.data, null, 2));

    const verificationStatus = response.data?.data?.verificationStatus;
    const errorMessage = response.data?.data?.errorMessage;

    if (verificationStatus === "VERIFIED" || verificationStatus === "VERIFICATION_COMPLETED") {
      // 🔹 Check if user exists
      let user = await User.findOne({ phone });

      // 🔹 If user doesn't exist, create a new user
      if (!user) {
        user = new User({
          firstName: "",
          lastName: "",
          phone,
          email: "",
          profilePicture: "",
          status: "active",
          bookings: [],
          reviews: [],
        });

        await user.save();
      }

      // ✅ Generate JWT Token
      const token = jwt.sign({ id: user._id, phone: user.phone }, JWT_SECRET, { expiresIn: "7d" });

      return res.json({
        message: "OTP verified successfully",
        token,
        user,
      });
    } else {
      return res.status(400).json({
        error: "Invalid OTP",
        reason: errorMessage || "OTP verification failed",
        verificationStatus,
        data: response.data,
      });
    }
  } catch (error) {
    console.error("Error verifying OTP:", error.response?.data || error.message);
    return res.status(500).json({
      error: "Failed to verify OTP",
      details: error.response?.data || error.message,
    });
  }
};
