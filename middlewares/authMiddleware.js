const jwt = require("jsonwebtoken");
const User = require("../modal/User");
const Admin = require("../modal/Admin"); // ✅ Import Admin Model
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

// 🔹 General Authentication Middleware (For Users & Admins)
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ error: "Unauthorized: No token provided" });

    const decoded = jwt.verify(token, JWT_SECRET);

    // 🔹 Check if User or Admin exists
    req.user = await User.findById(decoded.id).select("-password") || 
               await Admin.findById(decoded.id).select("-password");

    if (!req.user) return res.status(401).json({ error: "Unauthorized: Invalid token" });

    next(); // Proceed to next middleware
  } catch (error) {
    res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
  }
};

// 🔹 Super Admin Authentication Middleware
const verifySuperAdmin = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ error: "Unauthorized: No token provided" });

    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select("-password");

    if (!admin || admin.role !== "super-admin") {
      return res.status(403).json({ error: "Forbidden: Only Super Admin can access" });
    }

    req.user = admin;
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
  }
};

module.exports = { authMiddleware, verifySuperAdmin };
