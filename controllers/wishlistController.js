
import {
    getWishlistService,
    addToWishlistService,
    removeFromWishlistService
} from "../services/wishlistService.js";


// 1. Get wishlist
export const getWishlist = async (req, res, next) => {
    try {

        const wishlist = await getWishlistService(req.user._id);

        res.status(200).json({
            message: "Wishlist fetched successfully",
            wishlist
        });

    } catch (error) {
        next(error);
    }
};


// 2. Add to wishlist
export const addToWishlist = async (req, res, next) => {
    try {

        const result = await addToWishlistService(
            req.user._id,
            req.body.productId
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.wishlist && { wishlist: result.wishlist })
        });

    } catch (error) {
        next(error);
    }
};


// 3. Remove from wishlist
export const removeFromWishlist = async (req, res, next) => {
    try {

        const result = await removeFromWishlistService(
            req.user._id,
            req.params.productId
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.wishlist && { wishlist: result.wishlist })
        });

    } catch (error) {
        next(error);
    }
};
