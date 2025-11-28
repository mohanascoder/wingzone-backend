import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  addToCart,
  getCart,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";

const router = express.Router();

router.use(protect);
router.post("/add", addToCart);
router.get("/", getCart);
router.delete("/remove", removeFromCart);
router.delete("/clear", clearCart);

export default router;
