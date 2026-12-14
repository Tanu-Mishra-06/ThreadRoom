const mongoose = require("mongoose");

const NITS_EMAIL_REGEX = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*nits\.ac\.in$/i;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,24}$/;

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      default: "",
      trim: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      validate: {
        validator: function (value) {
          if (!this.isModified("username")) return true;
          return USERNAME_REGEX.test(value);
        },
        message:
          "Username must be 3-24 characters and contain only letters, numbers, underscores, or hyphens.",
      },
    },

    usernameChangedAt: {
      type: Date,
      default: Date.now,
    },

    usernameChangeCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value) => NITS_EMAIL_REGEX.test(value),
        message:
          "Only official NIT Silchar email addresses (@nits.ac.in) are allowed.",
      },
    },

    password: {
      type: String,
      required: true,
    },

    bio: {
      type: String,
      default: "",
      maxlength: 300,
      trim: true,
    },

    profilePicture: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);