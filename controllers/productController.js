
import Product from "../models/Product.js";

// 1. Get all active products with Filtering, Sorting, Searching and Pagination
export const getAllProducts = async (req, res, next) => {
    try {

        // Get query parameters
        const {
            category,
            search,
            sort,
            page = 1,
            limit = 10
        } = req.query;


        // FILTERING
        // Default filter: only active products
        const filter = {
            isDeleted: false
        };

        // Filter by category
        if (category) {
            filter.category = category;
        }


        // SEARCHING
        // Search product by name or description
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: escapedSearch, $options: "i" } },
                { description: { $regex: escapedSearch, $options: "i" } }
            ];
        }


        // SORTING
        // Default sorting: newest products first
        const sortOptions = {
            createdAt: -1
        };

        if (sort === "price_asc") {
            sortOptions.price = 1;
            delete sortOptions.createdAt;
        }
        else if (sort === "price_desc") {
            sortOptions.price = -1;
            delete sortOptions.createdAt;
        }
        else if (sort === "name_asc") {
            sortOptions.name = 1;
            delete sortOptions.createdAt;
        }
        else if (sort === "name_desc") {
            sortOptions.name = -1;
            delete sortOptions.createdAt;
        }


        // PAGINATION
        const currentPage = Math.max(1, parseInt(page, 10) || 1);

        const itemsPerPage = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const skip = (currentPage - 1) * itemsPerPage;


        // Count total matching products
        const totalProducts = await Product.countDocuments(filter);


        // Fetch products
        const products = await Product.find(filter)
            .sort(sortOptions)
            .skip(skip)
            .limit(itemsPerPage);


        // Total pages
        const totalPages = Math.ceil(totalProducts / itemsPerPage);


        res.status(200).json({
            message: "Products fetched successfully",

            pagination: {
                totalProducts,
                totalPages,
                currentPage,
                itemsPerPage
            },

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

        const { name } = req.body;

        // Check if product already exists
        const existingProduct = await Product.findOne({
            name: {
                $regex: `^${name.trim()}$`,
                $options: "i"
            },
            isDeleted: false
        });

        if (existingProduct) {
            return res.status(409).json({
                message: "Product already exists"
            });
        }

        // Create product if not exists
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
