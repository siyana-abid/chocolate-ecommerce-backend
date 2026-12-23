
import express from "express";

import {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder
} from "../controllers/orderController.js";

import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

// Create new order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

// Cancel order
router.put("/cancel/:id", protect, cancelOrder);

// Get single order
router.get("/:id", protect, getOrderById);

export default router;
