import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) return res.status(401).json({ msg: "Not authorized" });

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password -otp -resetToken");
    if (!user) return res.status(401).json({ msg: "User not found" });

    // attach to request
    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ msg: "Token invalid or expired" });
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ msg: "Not authorized" });
    if (!roles.includes(req.user.role)) return res.status(403).json({ msg: "Forbidden: Insufficient Role" });
    next();
  };
};
