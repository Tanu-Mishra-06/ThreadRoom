const mongoose = require("mongoose");
const User = require("../models/User");
const { uploadToCloudinary } = require("../config/cloudinary");
const {
  isValidUsername,
  escapeRegex,
  getUsernameChangeStatus,
  formatPrivateUser,
  formatPublicUser,
} = require("../utils/userUtils");

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ user: formatPrivateUser(user) });
  } catch (error) {
    console.error("Get my profile error:", error);
    res.status(500).json({ message: "Server error while fetching profile" });
  }
};

const getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = await User.findById(userId).select(
      "username bio profilePicture createdAt"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ user: formatPublicUser(user) });
  } catch (error) {
    console.error("Get public profile error:", error);
    res.status(500).json({ message: "Server error while fetching user" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { username, bio, removeProfilePicture } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const trimmedUsername =
      typeof username === "string" ? username.trim() : undefined;

    if (trimmedUsername !== undefined && trimmedUsername !== user.username) {
      if (!isValidUsername(trimmedUsername)) {
        return res.status(400).json({
          message:
            "Username must be 3-24 characters and use only letters, numbers, underscores, or hyphens",
        });
      }

      const changeStatus = getUsernameChangeStatus(user);
      if (!changeStatus.canChange) {
        if (changeStatus.reason === "limit_reached") {
          return res.status(400).json({
            message:
              "You have already used all 3 allowed username changes.",
          });
        }

        const unlockDateText = changeStatus.nextAllowedAt.toLocaleDateString(
          "en-US",
          { year: "numeric", month: "short", day: "numeric" }
        );
        return res.status(400).json({
          message: `You can only change your username once every month. Next change available on ${unlockDateText}.`,
        });
      }

      const existingUser = await User.findOne({
        _id: { $ne: user._id },
        username: {
          $regex: `^${escapeRegex(trimmedUsername)}$`,
          $options: "i",
        },
      });

      if (existingUser) {
        return res.status(400).json({
          message: "Username already taken",
        });
      }

      user.username = trimmedUsername;
      user.usernameChangeCount = (user.usernameChangeCount || 0) + 1;
      user.usernameChangedAt = new Date();
    }

    if (bio !== undefined) {
      const trimmedBio = String(bio).trim();
      if (trimmedBio.length > 300) {
        return res.status(400).json({
          message: "About section must be 300 characters or fewer",
        });
      }
      user.bio = trimmedBio;
    }

    if (req.file) {
      const uploadedImage = await uploadToCloudinary(
        req.file.buffer,
        "threadroom/avatars"
      );
      user.profilePicture = uploadedImage.secure_url;
    } else if (removeProfilePicture === "true") {
      user.profilePicture = "";
    }

    await user.save({ validateModifiedOnly: true });

    res.status(200).json({
      message: "Profile updated successfully",
      user: formatPrivateUser(user),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      message: "Server error while updating profile",
    });
  }
};

module.exports = {
  getMyProfile,
  getPublicProfile,
  updateProfile,
};