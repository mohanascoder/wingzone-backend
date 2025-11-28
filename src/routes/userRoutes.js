import express from "express";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

// Get profile (any authenticated user)
router.get("/profile", protect, async (req, res) => {
  return res.json({ user: req.user });
});

// Admin: list users
router.get("/list", protect, requireRole("admin"), async (req, res) => {
  const users = await User.find().select("-password -otp -resetToken");
  return res.json({ users });
});

// Admin: change user role (promote/demote)
router.patch("/role/:id", protect, requireRole("admin"), async (req, res) => {
  const { role } = req.body;
  if (!["customer", "admin", "other"].includes(role))
    return res.status(400).json({ msg: "Invalid role" });
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select("-password");
  return res.json({ user });
});

export default router;
