const express = require("express");
const {
  sendSignupOtp,
  registerUser,
  loginUser,
} = require("../controllers/authController");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/send-otp", sendSignupOtp);
router.post("/register", upload.single("profilePicture"), registerUser);
router.post("/login", loginUser);

module.exports = router;