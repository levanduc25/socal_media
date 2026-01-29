const nodemailer = require("nodemailer");
const generateOTP = require("./generateCrypto");
const generatePassword = require("./generatePassword");
const dotenv = require("dotenv");
dotenv.config();

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOTPEmail = async (to, otp) => {
  await transporter.sendMail({
    from: `"Mạng xã hội Jenly" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Mã OTP xác minh tài khoản",
    html: `
      <h2>Mã xác thực email</h2>
      <p>Mã xác thực của bạn là: ${otp}</p>
      <p>Mã này sẽ hết hạn sau 5 phút.</p>
      <p>Vui lòng không chia sẽ mã này cho bất kì ai.</p>
    `,
  });
};
const sendPassword = async (to, password) => {
  await transporter.sendMail({
    from: `"Mạng xã hội Jenly" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Mật khẩu mới của bạn",
    html: `
      <h2>Mật khẩu mới của bạn</h2>
      <p>Mật khẩu: ${password}</p>
      <p>Vui lòng không chia sẽ mật khẩu này cho bất kì ai.</p>
    `,
  });
};
module.exports = { sendOTPEmail, sendPassword };
