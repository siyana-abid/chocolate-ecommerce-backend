
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

// 1. Get logged-in user's wishlist
export const getWishlistService = async (userId) => {

    let wishlist = await Wishlist.findOne({
        user: userId
    }).populate("products");

    if (!wishlist) {
        wishlist = await Wishlist.create({
            user: userId,
            products: []
        });
    }

    return wishlist;
};


// 2. Add product to wishlist
export const addToWishlistService = async (userId, productId) => {

    const product = await Product.findOne({
        _id: productId,
        isDeleted: false
    });

    if (!product) {
        return {
            statusCode: 404,
            message: "Product not found"
        };
    }

    let wishlist = await Wishlist.findOne({
        user: userId
    });

    if (!wishlist) {
        wishlist = await Wishlist.create({
            user: userId,
            products: []
        });
    }

    if (wishlist.products.some(
        id => id.toString() === productId
    )) {
        return {
            statusCode: 400,
            message: "Product already exists in wishlist"
        };
    }

    wishlist.products.push(productId);

    await wishlist.save();
    await wishlist.populate("products");

    return {
        statusCode: 200,
        message: "Product added to wishlist successfully",
        wishlist
    };
};


// 3. Remove product from wishlist
export const removeFromWishlistService = async (userId, productId) => {

    const wishlist = await Wishlist.findOne({
        user: userId
    });

    if (!wishlist) {
        return {
            statusCode: 404,
            message: "Wishlist not found"
        };
    }

    const exists = wishlist.products.some(
        id => id.toString() === productId
    );

    if (!exists) {
        return {
            statusCode: 404,
            message: "Product not found in wishlist"
        };
    }

    wishlist.products = wishlist.products.filter(
        id => id.toString() !== productId
    );

    await wishlist.save();

    return {
        statusCode: 200,
        message: "Product removed from wishlist successfully",
        wishlist
    };
};
