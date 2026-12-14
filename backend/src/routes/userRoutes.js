const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  getPublicProfile,
  updateProfile,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/me", protect, getMyProfile);

router.put(
  "/profile",
  protect,
  upload.single("profilePicture"),
  updateProfile
);

router.get("/:userId", protect, getPublicProfile);

module.exports = router;