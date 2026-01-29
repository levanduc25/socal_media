const User = require("../models/user.model");
const OTP = require("../models/otp.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const generateOTP = require("../utils/generateCrypto");
const sendOTPEmail = require("../utils/sendEmail");
const generatePassword = require("../utils/generatePassword");
const { createToken, createRefreshToken } = require("../utils/generateToken");

exports.login = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const user = await User.findOne({ $or: [{ username }, { email }] });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!user.verified) {
      return res.status(403).json({ message: "User not verified" });
    }

    const payload = {
      id: user._id,
      username: user.username,
      isAdmin: user.isAdmin,
    };

    const accessToken = createAccessToken(payload);
    const refreshToken = createRefreshToken(payload);

    return res.json({ accessToken, refreshToken });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.register = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Username or email already exists" });
    }

    const newUser = new User({ username, email, password, verified: false });
    await newUser.save();

    // Tạo OTP verify email
    const otpCode = generateOTP();
    const codeHash = await bcrypt.hash(otpCode, 10);

    await OTP.create({
      userId: newUser._id,
      codeHash,
      purpose: "VERIFY_EMAIL",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await sendOTPEmail(email, otpCode);

    return res.status(201).json({
      message: "Register success. Please verify your email",
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.logout = (req, res) => {
  res.json({ message: "Logout successful" });
};
exports.refreshToken = (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token required" });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const accessToken = createAccessToken({
      id: decoded.id,
      username: decoded.username,
      isAdmin: decoded.isAdmin,
    });

    return res.json({ accessToken });
  } catch (err) {
    return res.status(403).json({ message: "Invalid refresh token" });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const otpCode = generateOTP();
    const codeHash = await bcrypt.hash(otpCode, 10);

    await OTP.findOneAndUpdate(
      { userId: user._id, purpose: "RESET_PASSWORD" },
      {
        codeHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
      { upsert: true }
    );

    await sendOTPEmail(email, otpCode);

    return res.json({ message: "OTP sent successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.verifyEmail = async (req, res) => {
  const { otp, email } = req.body;
  if (!otp || !email) {
    return res.status(400).json({ message: "Missing Data" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const vaild = await OTP.verifyOTP({
    userId: user._id,
    purpose: "VERIFY_EMAIL",
    otp,
  });
  if (!vaild) {
    return res.status(400).json({ message: "Invalid OTP" });
  }
  user.verified = true;
  user.verifiedAt = new Date();
  await user.save();
  return res.json({ message: "Email verified successfully" });
};

exports.resetPassword = async (req, res) => {
  const { otp, email, newPassword } = req.body;
  if (!otp || !email || !newPassword) {
    return res.status(400).json({ message: "Missing Data" });
  }
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  const vaild = await OTP.verifyOTP({
    userId: user._id,
    purpose: "RESET_PASSWORD",
    otp,
  });
  if (!vaild) {
    return res.status(400).json({ message: "Invalid OTP" });
  }
  user.password = generatePassword;
  await user.save();
  return res.json({ message: "Password reset successfully" });
};