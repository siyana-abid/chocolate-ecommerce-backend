
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// 1. Get Cart using Aggregation
export const getCartService = async (userId) => {

    let existingCart = await Cart.findOne({
        user: userId
    });

    if (!existingCart) {
        existingCart = await Cart.create({
            user: userId,
            items: []
        });
    }

    if (existingCart.items.length === 0) {
        return {
            statusCode: 200,
            message: "Cart fetched successfully",
            cart: {
                _id: existingCart._id,
                user: existingCart.user,
                items: [],
                totalQuantity: 0,
                totalAmount: 0
            }
        };
    }

    const cart = await Cart.aggregate([
        {
            $match: {
                user: userId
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

    return {
        statusCode: 200,
        message: "Cart fetched successfully",
        cart: cart[0] || {
            _id: existingCart._id,
            user: existingCart.user,
            items: [],
            totalQuantity: 0,
            totalAmount: 0
        }
    };
};


// 2. Add Product to Cart
export const addToCartService = async (userId, productId, quantity) => {

    if (!Number.isInteger(quantity) || quantity < 1) {
        return {
            statusCode: 400,
            message: "Quantity must be a positive integer"
        };
    }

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

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
        cart = await Cart.create({
            user: userId,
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
        return {
            statusCode: 400,
            message: "Not enough stock available"
        };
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

    return {
        statusCode: 200,
        message: "Product added to cart successfully",
        cart
    };
};


// 3. Update Cart Quantity
export const updateCartQuantityService = async (userId, productId, quantity) => {

    if (!Number.isInteger(quantity) || quantity < 1) {
        return {
            statusCode: 400,
            message: "Quantity must be a positive integer"
        };
    }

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

    if (quantity > product.stock) {
        return {
            statusCode: 400,
            message: "Not enough stock available"
        };
    }

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        return {
            statusCode: 404,
            message: "Cart not found"
        };
    }

    const item = cart.items.find(
        item => item.product.toString() === productId
    );

    if (!item) {
        return {
            statusCode: 404,
            message: "Product not found in cart"
        };
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.product");

    return {
        statusCode: 200,
        message: "Cart quantity updated successfully",
        cart
    };
};


// 4. Remove Product from Cart
export const removeFromCartService = async (userId, productId) => {

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
        return {
            statusCode: 404,
            message: "Cart not found"
        };
    }

    const itemExists = cart.items.some(
        item => item.product.toString() === productId
    );

    if (!itemExists) {
        return {
            statusCode: 404,
            message: "Product not found in cart"
        };
    }

    cart.items = cart.items.filter(
        item => item.product.toString() !== productId
    );

    await cart.save();
    await cart.populate("items.product");

    return {
        statusCode: 200,
        message: "Product removed from cart successfully",
        cart
    };
};
