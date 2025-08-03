const express = require("express");
const multer = require("multer");
const { updateProfilePicture, updateUser, deleteUser, getAllUsers, getUserById } = require("../controllers/userController");
const {authMiddleware} = require("../middleware/authMiddleware"); // Ensure user is authenticated

const router = express.Router();

// 🔹 Configure Multer for file uploads
const storage = multer.diskStorage({});
const upload = multer({ storage });

// 🔹 Routes
router.get("/profile",  getAllUsers);  // ✅ Get All profile
router.get("/profile/:id",  getUserById);  // ✅ Get All profile
router.put("/update", authMiddleware, updateUser);       // ✅ Update user details
router.delete("/delete", authMiddleware, deleteUser);    // ✅ Delete user account
router.post("/upload-profile-pic", authMiddleware, upload.single("profilePicture"), updateProfilePicture); // ✅ Update profile picture

module.exports = router;
