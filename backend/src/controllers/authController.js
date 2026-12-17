const crypto = require("crypto");
const User = require("../models/User");
const EmailOtp = require("../models/EmailOtp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { uploadToCloudinary } = require("../config/cloudinary");
const { sendSignupOtpEmail } = require("../utils/emailService");
const {
  isNitsEmail,
  isValidUsername,
  escapeRegex,
  formatPrivateUser,
} = require("../utils/userUtils");

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const validateSignupInputs = ({ username, email, password }) => {
  if (!username || !email || !password) {
    return {
      error: "Username, college email, and password are required",
    };
  }

  const trimmedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!isNitsEmail(normalizedEmail)) {
    return {
      error:
        "Only official NIT Silchar college email IDs (@nits.ac.in) are allowed",
    };
  }

  if (!isValidUsername(trimmedUsername)) {
    return {
      error:
        "Username must be 3-24 characters and use only letters, numbers, underscores, or hyphens",
    };
  }

  if (password.length < 6) {
    return {
      error: "Password must be at least 6 characters long",
    };
  }

  return { trimmedUsername, normalizedEmail };
};

const checkEmailAndUsernameAvailability = async ({
  normalizedEmail,
  trimmedUsername,
}) => {
  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    return "Email already registered";
  }

  const existingUsername = await User.findOne({
    username: { $regex: `^${escapeRegex(trimmedUsername)}$`, $options: "i" },
  });
  if (existingUsername) {
    return "Username already taken";
  }

  return null;
};

const sendSignupOtp = async (req, res) => {
  try {
    const validation = validateSignupInputs(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const { trimmedUsername, normalizedEmail } = validation;

    const availabilityError = await checkEmailAndUsernameAvailability({
      normalizedEmail,
      trimmedUsername,
    });
    if (availabilityError) {
      return res.status(400).json({ message: availabilityError });
    }

    const existingOtp = await EmailOtp.findOne({ email: normalizedEmail });
    if (existingOtp) {
      const elapsedMs = Date.now() - new Date(existingOtp.updatedAt).getTime();
      if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil(
          (OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000
        );
        return res.status(429).json({
          message: `Please wait ${waitSeconds}s before requesting another OTP.`,
        });
      }
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

    await EmailOtp.findOneAndUpdate(
      { email: normalizedEmail },
      { otpHash, attempts: 0, expiresAt },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    try {
      await sendSignupOtpEmail({
        to: normalizedEmail,
        otp,
        username: trimmedUsername,
      });
    } catch (mailError) {
      await EmailOtp.deleteMany({ email: normalizedEmail });
      throw mailError;
    }

    res.status(200).json({
      message: "An OTP has been sent to your registered email.",
      email: normalizedEmail,
      expiresInSeconds: OTP_EXPIRY_MS / 1000,
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(error.status || 500).json({
      message:
        error.status === 500 && error.message
          ? error.message
          : "Failed to send verification OTP. Please try again.",
    });
  }
};

const registerUser = async (req, res) => {
  try {
    const { username, email, password, otp } = req.body;

    const validation = validateSignupInputs({ username, email, password });
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const trimmedOtp = typeof otp === "string" ? otp.trim() : "";
    if (!/^\d{6}$/.test(trimmedOtp)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid 6-digit OTP." });
    }

    const { trimmedUsername, normalizedEmail } = validation;

    const otpRecord = await EmailOtp.findOne({ email: normalizedEmail });
    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      return res.status(400).json({
        message: "OTP has expired or was not requested. Please request a new OTP.",
      });
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(400).json({
        message: "Too many incorrect OTP attempts. Please request a new OTP.",
      });
    }

    const isOtpValid = await bcrypt.compare(trimmedOtp, otpRecord.otpHash);
    if (!isOtpValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      return res.status(400).json({
        message: "Invalid OTP. Please check the code and try again.",
      });
    }

    const availabilityError = await checkEmailAndUsernameAvailability({
      normalizedEmail,
      trimmedUsername,
    });
    if (availabilityError) {
      return res.status(400).json({ message: availabilityError });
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

    await EmailOtp.deleteMany({ email: normalizedEmail });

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
  sendSignupOtp,
  registerUser,
  loginUser,
};