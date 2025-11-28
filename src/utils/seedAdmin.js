import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email: "admin@wingzone.in" });
  if (existing) {
    console.log("Admin already exists");
    process.exit(0);
  }
  const hashed = await bcrypt.hash("Admin@1234", 10);
  const admin = new User({
    name: "WingZone Admin",
    email: "admin@wingzone.in",
    password: hashed,
    role: "admin",
    isVerified: true,
  });
  await admin.save();
  console.log("Admin created:", admin.email);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
