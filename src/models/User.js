import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["customer", "admin", "other"],
    default: "customer",
  },
  isVerified: { type: Boolean, default: false },

  // OTP for email verification
  otp: String,
  otpExpires: Date,

  // Password reset token
  resetToken: String,
  resetTokenExpires: Date,

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
