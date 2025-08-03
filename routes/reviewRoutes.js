const express = require("express");
const { createReview, getUserReviews, getBookingReviews, updateReview, deleteReview } = require("../controllers/reviewController");
const {authMiddleware} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, createReview); // 🔹 Create a review
router.get("/user", authMiddleware, getUserReviews); // 🔹 Get reviews of logged-in user
router.get("/booking/:bookingId", getBookingReviews); // 🔹 Get all reviews for a booking
router.put("/:reviewId", authMiddleware, updateReview); // 🔹 Update a review
router.delete("/:reviewId", authMiddleware, deleteReview); // 🔹 Delete a review

module.exports = router;
