
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

// 1. Get logged-in user's wishlist
export const getWishlist = async (req, res, next) => {
    try {
        let wishlist = await Wishlist.findOne({
            user: req.user._id
        }).populate("products");

        if (!wishlist) {
            wishlist = await Wishlist.create({
                user: req.user._id,
                products: []
            });
        }

        res.status(200).json({
            message: "Wishlist fetched successfully",
            wishlist
        });
    } catch (error) {
        next(error);
    }
};

// 2. Add product to wishlist
export const addToWishlist = async (req, res, next) => {
    try {
        const { productId } = req.body;

        const product = await Product.findOne({
            _id: productId,
            isDeleted: false
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let wishlist = await Wishlist.findOne({
            user: req.user._id
        });

        if (!wishlist) {
            wishlist = await Wishlist.create({
                user: req.user._id,
                products: []
            });
        }

        if (wishlist.products.some(
            id => id.toString() === productId
        )) {
            return res.status(400).json({
                message: "Product already exists in wishlist"
            });
        }

        wishlist.products.push(productId);

        await wishlist.save();
        await wishlist.populate("products");

        res.status(200).json({
            message: "Product added to wishlist successfully",
            wishlist
        });
    } catch (error) {
        next(error);
    }
};

// 3. Remove product from wishlist
export const removeFromWishlist = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const wishlist = await Wishlist.findOne({
            user: req.user._id
        });

        if (!wishlist) {
            return res.status(404).json({
                message: "Wishlist not found"
            });
        }

        const exists = wishlist.products.some(
            id => id.toString() === productId
        );

        if (!exists) {
            return res.status(404).json({
                message: "Product not found in wishlist"
            });
        }

        wishlist.products = wishlist.products.filter(
            id => id.toString() !== productId
        );

        await wishlist.save();

        res.status(200).json({
            message: "Product removed from wishlist successfully",
            wishlist
        });
    } catch (error) {
        next(error);
    }
};
