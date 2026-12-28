
import express from "express";

import {
    registerUser,
    loginUser
} from "../controllers/authController.js";

import {
    registerSchema,
    loginSchema
} from "../validations/authValidation.js";

import validate from "../middlewares/validateMiddleware.js";

import protect from "../middlewares/authMiddleware.js";
import adminOnly from "../middlewares/adminMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication APIs
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Siyana
 *               email:
 *                 type: string
 *                 example: siya@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: User already exists
 */
router.post(
    "/register",
    validate(registerSchema),
    registerUser
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: siya@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid email or password
 */
router.post(
    "/login",
    validate(loginSchema),
    loginUser
);

/**
 * @swagger
 * /api/auth/protected-test:
 *   get:
 *     summary: Test protected route
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User authenticated successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/protected-test", protect, (req, res) => {

    res.json({
        message: "You are authenticated",
        user: req.user
    });

});

/**
 * @swagger
 * /api/auth/admin-test:
 *   get:
 *     summary: Test admin-only route
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Welcome Admin
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get("/admin-test", protect, adminOnly, (req, res) => {

    res.json({
        message: "Welcome Admin"
    });

});

export default router;
