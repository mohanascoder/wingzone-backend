import express from "express";
import { protect, requireRole } from "../middlewares/authMiddleware.js";
import {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

// Customer
router.post("/", protect, placeOrder);
router.get("/my", protect, getMyOrders);

// Admin
router.get("/", protect, requireRole("admin"), getAllOrders);
router.patch("/:id", protect, requireRole("admin"), updateOrderStatus);

export default router;
