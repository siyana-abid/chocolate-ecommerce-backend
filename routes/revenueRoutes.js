
import express from "express";

import { getRevenueData } from "../controllers/revenueController.js";

import protect from "../middlewares/authMiddleware.js";
import adminOnly from "../middlewares/adminMiddleware.js";

const router = express.Router();

// Admin-only revenue API
router.get("/", protect, adminOnly, getRevenueData);

export default router;
