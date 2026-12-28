
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// 1. Get logged-in user's cart using Aggregation
export const getCart = async (req, res, next) => {
    try {

        // Find existing cart
        let existingCart = await Cart.findOne({
            user: req.user._id
        });

        // Create cart if not found
        if (!existingCart) {
            existingCart = await Cart.create({
                user: req.user._id,
                items: []
            });
        }

        // If cart is empty, return empty cart
        if (existingCart.items.length === 0) {
            return res.status(200).json({
                message: "Cart fetched successfully",
                cart: {
                    _id: existingCart._id,
                    user: existingCart.user,
                    items: [],
                    totalQuantity: 0,
                    totalAmount: 0
                }
            });
        }

        // Aggregation Pipeline
        const cart = await Cart.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },
            {
                $unwind: "$items"
            },
            {
                $lookup: {
                    from: "products",
                    localField: "items.product",
                    foreignField: "_id",
                    as: "productDetails"
                }
            },
            {
                $unwind: "$productDetails"
            },
            {
                $project: {
                    user: 1,
                    product: "$productDetails",
                    quantity: "$items.quantity",
                    subtotal: {
                        $multiply: [
                            "$items.quantity",
                            "$productDetails.price"
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: "$_id",
                    user: { $first: "$user" },

                    items: {
                        $push: {
                            product: "$product",
                            quantity: "$quantity",
                            subtotal: "$subtotal"
                        }
                    },

                    totalQuantity: {
                        $sum: "$quantity"
                    },

                    totalAmount: {
                        $sum: "$subtotal"
                    }
                }
            }
        ]);

        res.status(200).json({
            message: "Cart fetched successfully",
            cart: cart[0] || {
                _id: existingCart._id,
                user: existingCart.user,
                items: [],
                totalQuantity: 0,
                totalAmount: 0
            }
        });

    } catch (error) {
        next(error);
    }
};


// 2. Add product to cart
export const addToCart = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be a positive integer"
            });
        }

        const product = await Product.findOne({
            _id: productId,
            isDeleted: false
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                items: []
            });
        }

        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        const newQuantity = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        if (newQuantity > product.stock) {
            return res.status(400).json({
                message: "Not enough stock available"
            });
        }

        if (existingItem) {
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity
            });
        }

        await cart.save();
        await cart.populate("items.product");

        res.status(200).json({
            message: "Product added to cart successfully",
            cart
        });

    } catch (error) {
        next(error);
    }
};


// 3. Update cart product quantity
export const updateCartQuantity = async (req, res, next) => {
    try {
        const { quantity } = req.body;
        const { productId } = req.params;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be a positive integer"
            });
        }

        const product = await Product.findOne({
            _id: productId,
            isDeleted: false
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: "Not enough stock available"
            });
        }

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        item.quantity = quantity;

        await cart.save();
        await cart.populate("items.product");

        res.status(200).json({
            message: "Cart quantity updated successfully",
            cart
        });

    } catch (error) {
        next(error);
    }
};


// 4. Remove product from cart
export const removeFromCart = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const itemExists = cart.items.some(
            item => item.product.toString() === productId
        );

        if (!itemExists) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();
        await cart.populate("items.product");

        res.status(200).json({
            message: "Product removed from cart successfully",
            cart
        });

    } catch (error) {
        next(error);
    }
};
