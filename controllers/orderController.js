
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// 1. Create Order
export const createOrder = async (req, res, next) => {
    try {
        const { selectedProductIds } = req.body;

        // Check selected products
        if (
            !Array.isArray(selectedProductIds) ||
            selectedProductIds.length === 0
        ) {
            return res.status(400).json({
                message: "Please select products to order"
            });
        }

        const cart = await Cart.findOne({
            user: req.user._id
        }).populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        // Get only selected cart items
        const selectedIds = [
            ...new Set(selectedProductIds.map(id => id.toString()))
        ];

        const selectedItems = cart.items.filter(item =>
            selectedIds.includes(item.product?._id.toString())
        );

        // Check whether all selected products exist in cart
        if (selectedItems.length !== selectedIds.length) {
            return res.status(404).json({
                message: "Some selected products were not found in cart"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        // Check selected products and calculate total
        for (const item of selectedItems) {
            const product = item.product;

            if (!product || product.isDeleted) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            if (item.quantity > product.stock) {
                return res.status(400).json({
                    message: `Not enough stock for ${product.name}`
                });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });

            totalAmount += product.price * item.quantity;
        }

        // Reduce stock only for selected products
        for (const item of selectedItems) {
            await Product.findByIdAndUpdate(
                item.product._id,
                {
                    $inc: { stock: -item.quantity }
                }
            );
        }

        // Create order with selected products
        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            totalAmount
        });

        // Remove only ordered products from cart
        cart.items = cart.items.filter(item =>
            !selectedIds.includes(item.product._id.toString())
        );

        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get logged-in user's orders
export const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).populate("items.product");

        res.status(200).json({
            message: "Orders fetched successfully",
            orders
        });

    } catch (error) {
        next(error);
    }
};


// 3. Get single order
export const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate("items.product");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order fetched successfully",
            order
        });

    } catch (error) {
        next(error);
    }
};


// 4. Cancel Order
export const cancelOrder = async (req, res, next) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        // Only pending orders can be cancelled
        if (order.status !== "pending") {
            return res.status(400).json({
                message: "Only pending orders can be cancelled"
            });
        }

        // Paid orders need refund processing
        if (order.paymentStatus === "paid") {
            return res.status(400).json({
                message: "Paid order cancellation requires refund processing"
            });
        }

        // Restore stock for ordered products
        for (const item of order.items) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: { stock: item.quantity }
                }
            );
        }

        // Update order status
        order.status = "cancelled";

        await order.save();

        res.status(200).json({
            message: "Order cancelled successfully",
            order
        });

    } catch (error) {
        next(error);
    }
};
