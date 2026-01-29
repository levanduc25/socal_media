const OTP = require("../models/otp.model");
const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const generateOTP = require("../utils/generateCrypto");

exports.verifyOTP = async (req, res) => {
  const { otp, purpose, email } = req.body;
  if (!otp || !purpose || !email) {
    return res.status(400).json({ message: "Misssing Data" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const otpEntry = await OTP.findOne({
      userId: user._id,
      purpose,
      expiresAt: { $gt: new Date() },
      codeHash: await bcrypt.hash(otp, 10),
    }).sort({ createdAt: -1 });
    if (!otpEntry) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    const isMatch = await bcrypt.compare(otp, otpEntry.codeHash);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    if (purpose === "VERIFY_EMAIL") {
      user.verified = true;
      user.verifiedAt = new Date();
      await user.save();
    }
    await otpEntry.deleteOne();
    res.json({ message: "OTP verified successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.resendOTP = async (req, res) => {
  const { email, purpose } = req.body;
  if (!email || !purpose) {
    return res.status(400).json({ message: "Missing Data" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const lastOtp = await OTP.findOne({
      userId: user._id,
      purpose,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });
    if (lastOtp && Date.now() - lastOtp.createdAt < 60000) {
      return res
        .status(401)
        .json({ message: "Please wait before requesting another OTP" });
    }
    const otpCode = generateOTP();
    const otpHash = await bcrypt.hash(otpCode, 10);
    await OTP.findOneAndUpdate(
      { userId: user._id, purpose },
      {
        codeHash: otpHash,
        expiresAt: new Date(Date.now() + 5 * 60000),
      },
      { upsert: true }
    );
    await sendOTPEmail(email, otpCode);
    res.json({ message: "OTP resent successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
exports.checkOTP = async (req, res) => {
  const { email, otp, purpose } = req.body;
  if (!email || !otp || !purpose) {
    return res.status(400).json({ message: "Missing Data" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    const otpEntry = await OTP.findOne({
      userId: user._id,
      purpose,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });
    if (otpEntry) {
      return res.status(200).json({ message: "OTP is valid" });
    } else {
      return res.status(400).json({ message: "Invalid OTP" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
