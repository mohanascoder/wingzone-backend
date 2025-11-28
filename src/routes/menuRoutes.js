import express from "express";
import {
  createMenuItem,
  getAllMenuItems,
  getMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../controllers/menuController.js";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import { upload } from "../config/multer.js";

const router = express.Router();

// Public Routes
router.get("/", getAllMenuItems);
router.get("/:id", getMenuItem);

// Protected (Admin) Routes
router.post("/", protect, requireRole("admin"), upload.single("image"), createMenuItem);
router.patch("/:id", protect, requireRole("admin"), updateMenuItem);
router.delete("/:id", protect, requireRole("admin"), deleteMenuItem);

export default router;
