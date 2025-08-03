const User = require("../modal/User");

// Update user profile picture
exports.updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.profilePicture = req.file.path; // Cloudinary URL
    await user.save();

    res.json({ message: "Profile picture updated successfully", profilePicture: user.profilePicture });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    console.log("🔹 Fetching all users...");

    const users = await User.find({})
      .populate({
        path: "bookings",
        options: { strictPopulate: false },
      })
      .populate({
        path: "reviews",
        populate: { path: "booking", select: "destination date" },
        options: { strictPopulate: false },
      });

    if (!users || users.length === 0) {
      console.warn("⚠️ No users found in the database.");
      return res.status(404).json({ message: "No users found" });
    }

    console.log(`✅ Total users found: ${users.length}`);

    // Ensure bookings & reviews are always arrays
    const safeUsers = users.map((user) => ({
      ...user.toObject(),
      bookings: user.bookings || [],
      reviews: user.reviews || [],
    }));

    res.json(safeUsers);
  } catch (error) {
    console.error("❌ Error fetching all users:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const userId = req.params.id;
    console.log(`🔹 Fetching user by ID: ${userId}`);

    const user = await User.findById(userId)
      .populate({
        path: "bookings",
        options: { strictPopulate: false },
      })
      .populate({
        path: "reviews",
        populate: { path: "booking", select: "destination date" },
        options: { strictPopulate: false },
      });

    if (!user) {
      console.warn(`⚠️ User not found with ID: ${userId}`);
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`✅ User found: ${user.firstName} ${user.lastName} (${user.phone})`);
    console.log(`📌 Bookings Count: ${user.bookings?.length || 0}`);
    console.log(`📌 Reviews Count: ${user.reviews?.length || 0}`);

    res.json({
      ...user.toObject(),
      bookings: user.bookings || [],
      reviews: user.reviews || [],
    });

  } catch (error) {
    console.error("❌ Error fetching user by ID:", error);
    res.status(500).json({ message: "Server error", error });
  }
};



// Update user details
exports.updateUser = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.user.id, req.body, { new: true });
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete user account
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
