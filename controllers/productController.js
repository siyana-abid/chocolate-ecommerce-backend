
import Product from "../models/Product.js";

// 1. Get all active products with category filtering
export const getAllProducts = async (req, res, next) => {
    try {
        // Get category from URL query parameter
        const { category } = req.query;

        // Default filter: show only active products
        const filter = {
            isDeleted: false
        };

        // Apply category filter if provided
        if (category) {
            filter.category = category;
        }

        const products = await Product.find(filter);

        res.status(200).json({
            message: "Products fetched successfully",
            products
        });
    } catch (error) {
        next(error);
    }
};


// 2. Get single product by ID
export const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isDeleted: false
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product fetched successfully",
            product
        });
    } catch (error) {
        next(error);
    }
};


// 3. Create a new product (Admin)
export const createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (error) {
        next(error);
    }
};


// 4. Update product (Admin)
export const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                isDeleted: false
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product
        });
    } catch (error) {
        next(error);
    }
};


// 5. Soft delete product (Admin)
export const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                isDeleted: false
            },
            {
                isDeleted: true
            },
            {
                new: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
