
import express from "express";

import {
    getCart,
    addToCart,
    updateCartQuantity,
    removeFromCart
} from "../controllers/cartController.js";

import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

// All cart routes require login

router.get("/", protect, getCart);

router.post("/add", protect, addToCart);

router.put("/update/:productId", protect, updateCartQuantity);

router.delete("/remove/:productId", protect, removeFromCart);

export default router;
