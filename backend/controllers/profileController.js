
const User = require("../models/User");

// GET LOGGED-IN STUDENT PROFILE
const getMyProfile = async (req, res) => {


  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully.",
      user,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    res.status(500).json({
      message: "Server error while fetching profile.",
    });
  }
};

// UPDATE LOGGED-IN STUDENT PROFILE
const updateMyProfile = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      college,
      department,
      course,
      academicYear,
      bio,
      location,
      profilePicture,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (fullName !== undefined) {
      if (!fullName.trim()) {
        return res.status(400).json({
          message: "Full name cannot be empty.",
        });
      }
      user.fullName = fullName.trim();
    }

    const fields = {
      phone,
      college,
      department,
      course,
      academicYear,
      bio,
      location,
      profilePicture,
    };

    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) {
        user[key] = value;
      }
    });

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    res.status(200).json({
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    res.status(500).json({
      message: "Server error while updating profile.",
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
};
