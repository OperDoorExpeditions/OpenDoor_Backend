const Review = require("../modal/Review");
const Booking = require("../modal/Booking");

// ✅ Create a Review
exports.createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    // 🔹 Ensure the user has a valid booking before they can leave a review
    const booking = await Booking.findOne({ _id: bookingId, user: req.user.id });
    if (!booking) {
      return res.status(400).json({ message: "Invalid booking or unauthorized" });
    }

    const review = new Review({
      user: req.user.id,
      booking: bookingId,
      rating,
      comment,
    });

    await review.save();
    res.status(201).json({ message: "Review added successfully", review });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Get all reviews for a user
exports.getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user.id }).populate("booking");
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Get all reviews for a specific booking
exports.getBookingReviews = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const reviews = await Review.find({ booking: bookingId }).populate("user", "firstName lastName");
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Update a Review
exports.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;

    const review = await Review.findOneAndUpdate(
      { _id: reviewId, user: req.user.id }, // 🔹 Only allow user to update their own review
      { rating, comment },
      { new: true }
    );

    if (!review) return res.status(404).json({ message: "Review not found or unauthorized" });

    res.json({ message: "Review updated", review });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Delete a Review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findOneAndDelete({ _id: reviewId, user: req.user.id }); // 🔹 Only allow user to delete their own review
    if (!review) return res.status(404).json({ message: "Review not found or unauthorized" });

    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
