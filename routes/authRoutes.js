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


// REGISTER
router.post(
    "/register",
    validate(registerSchema),
    registerUser
);


// LOGIN
router.post(
    "/login",
    validate(loginSchema),
    loginUser
);


// TEMPORARY PROTECTED TEST ROUTE
router.get("/protected-test", protect, (req, res) => {

    res.json({
        message: "You are authenticated",
        user: req.user
    });

});


// TEMPORARY ADMIN TEST ROUTE
router.get("/admin-test", protect, adminOnly, (req, res) => {

    res.json({
        message: "Welcome Admin"
    });

});

export default router;