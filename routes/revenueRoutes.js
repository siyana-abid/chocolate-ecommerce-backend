
import express from "express";

import { getRevenueData } from "../controllers/revenueController.js";

import protect from "../middlewares/authMiddleware.js";
import adminOnly from "../middlewares/adminMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Revenue
 *   description: Admin revenue management APIs
 */

/**
 * @swagger
 * /api/admin/revenue:
 *   get:
 *     summary: Get revenue statistics
 *     tags: [Revenue]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Revenue data fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.get("/", protect, adminOnly, getRevenueData);

export default router;
