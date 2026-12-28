
import {
    getCartService,
    addToCartService,
    updateCartQuantityService,
    removeFromCartService
} from "../services/cartService.js";


// 1. Get Cart
export const getCart = async (req, res, next) => {
    try {

        const result = await getCartService(req.user._id);

        res.status(result.statusCode).json({
            message: result.message,
            cart: result.cart
        });

    } catch (error) {
        next(error);
    }
};


// 2. Add to Cart
export const addToCart = async (req, res, next) => {
    try {

        const { productId, quantity } = req.body;

        const result = await addToCartService(
            req.user._id,
            productId,
            quantity
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.cart && { cart: result.cart })
        });

    } catch (error) {
        next(error);
    }
};


// 3. Update Cart Quantity
export const updateCartQuantity = async (req, res, next) => {
    try {

        const { quantity } = req.body;
        const { productId } = req.params;

        const result = await updateCartQuantityService(
            req.user._id,
            productId,
            quantity
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.cart && { cart: result.cart })
        });

    } catch (error) {
        next(error);
    }
};


// 4. Remove from Cart
export const removeFromCart = async (req, res, next) => {
    try {

        const { productId } = req.params;

        const result = await removeFromCartService(
            req.user._id,
            productId
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.cart && { cart: result.cart })
        });

    } catch (error) {
        next(error);
    }
};
