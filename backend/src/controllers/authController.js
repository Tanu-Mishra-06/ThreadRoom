const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { uploadToCloudinary } = require("../config/cloudinary");
const {
  isNitsEmail,
  isValidUsername,
  escapeRegex,
  formatPrivateUser,
} = require("../utils/userUtils");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "Username, college email, and password are required" });
    }

    const trimmedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!isNitsEmail(normalizedEmail)) {
      return res.status(400).json({
        message:
          "Only official NIT Silchar college email IDs (@nits.ac.in) are allowed",
      });
    }

    if (!isValidUsername(trimmedUsername)) {
      return res.status(400).json({
        message:
          "Username must be 3-24 characters and use only letters, numbers, underscores, or hyphens",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const existingUsername = await User.findOne({
      username: { $regex: `^${escapeRegex(trimmedUsername)}$`, $options: "i" },
    });
    if (existingUsername) {
      return res.status(400).json({ message: "Username already taken" });
    }

    let profilePicture = "";
    if (req.file) {
      const uploadedImage = await uploadToCloudinary(
        req.file.buffer,
        "threadroom/avatars"
      );
      profilePicture = uploadedImage.secure_url;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    const user = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      profilePicture,
      usernameChangedAt: now,
      usernameChangeCount: 0,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: formatPrivateUser(user),
    });
  } catch (error) {
    console.error("Register error:", error);
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res
        .status(400)
        .json({ message: firstError || "Invalid registration details" });
    }
    res.status(500).json({ message: "Server error during registration" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "College email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isNitsEmail(normalizedEmail)) {
      return res.status(400).json({
        message:
          "Only official NIT Silchar college email IDs (@nits.ac.in) are allowed",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      message: "Login successful",
      token,
      user: formatPrivateUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

module.exports = {
  registerUser,
  loginUser,
};