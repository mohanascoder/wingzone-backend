import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";
import User from "../models/User.js";
import { sendEmail } from "../utils/sendEmail.js";
import { generateOtp, generateTokenString } from "../utils/generateOtp.js";

const OTP_EXPIRES_MIN = Number(process.env.OTP_EXPIRES_MIN || 10);
const RESET_EXPIRES_MIN = Number(process.env.RESET_TOKEN_EXPIRES_MIN || 15);

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email || !password)
      return res.status(400).json({ msg: "Email and password required" });
    if (!validator.isEmail(email))
      return res.status(400).json({ msg: "Invalid email" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ msg: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const otp = generateOtp(6);
    const otpExpires = new Date(Date.now() + OTP_EXPIRES_MIN * 60 * 1000);

    const user = new User({
      name,
      email,
      password: hashed,
      role:
        role && ["customer", "admin", "manager", "other"].includes(role)
          ? role
          : "customer",
      otp,
      otpExpires,
      isVerified: false,
    });
    await user.save();

    // send OTP email
    const html = `<p>Hello ${name || ""},</p>
      <p>Your verification code is <b>${otp}</b>. It expires in ${OTP_EXPIRES_MIN} minutes.</p>`;
    await sendEmail({ to: email, subject: "Verify your email", html });

    return res
      .status(201)
      .json({ msg: "Registered. OTP sent to email.", user: user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ msg: "Email and OTP required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ msg: "No account with that email" });
    if (user.isVerified)
      return res.status(400).json({ msg: "Already verified" });
    if (!user.otp || user.otp !== otp)
      return res.status(400).json({ msg: "Invalid OTP" });
    if (user.otpExpires < Date.now())
      return res.status(400).json({ msg: "OTP expired" });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    return res.json({ msg: "Email verified" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ msg: "Email and password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Invalid credentials" });
    if (!user.isVerified)
      return res.status(403).json({ msg: "Email not verified" });

    const payload = { id: user._id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ msg: "Email required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ msg: "No account with that email" });

    const token = generateTokenString(32);
    user.resetToken = token;
    user.resetTokenExpires = new Date(
      Date.now() + RESET_EXPIRES_MIN * 60 * 1000
    );
    await user.save();

    const resetLink = `${process.env.CLIENT_URL}/reset-password?email=${encodeURIComponent(email)}&token=${token}`;
    const html = `<p>Hello,</p><p>Use the link below to reset your password. It expires in ${RESET_EXPIRES_MIN} minutes.</p>
                  <p><a href="${resetLink}">Reset password</a></p>
                  <p>If you didn't request this, ignore this email.</p>`;

    await sendEmail({ to: email, subject: "Password reset", html });

    return res.json({ msg: "Reset instructions sent to email" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword)
      return res.status(400).json({ msg: "Missing fields" });

    const user = await User.findOne({ email, resetToken: token });
    if (!user) return res.status(400).json({ msg: "Invalid token or email" });
    if (user.resetTokenExpires < Date.now())
      return res.status(400).json({ msg: "Token expired" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    return res.json({ msg: "Password reset successful" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
};
