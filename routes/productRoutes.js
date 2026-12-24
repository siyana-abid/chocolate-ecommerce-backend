
import express from "express";

import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import  protect from "../middlewares/authMiddleware.js";
import  adminOnly  from "../middlewares/adminMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";

import {
    createProductSchema,
    updateProductSchema
} from "../validations/ProductValidation.js";

const router = express.Router();

// Public routes
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Admin-only routes
router.post(
    "/",
    protect,
    adminOnly,
    validate(createProductSchema),
    createProduct
);

router.put(
    "/:id",
    protect,
    adminOnly,
    validate(updateProductSchema),
    updateProduct
);

router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteProduct
);

export default router;
