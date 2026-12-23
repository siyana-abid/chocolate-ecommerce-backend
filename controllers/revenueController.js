
import Order from "../models/Order.js";

// Get revenue statistics (Admin)
export const getRevenueData = async (req, res, next) => {
    try {
        // Get all delivered and paid orders
        const orders = await Order.find({
            status: "delivered",
            paymentStatus: "paid"
        });

        // Calculate total revenue
        const totalRevenue = orders.reduce(
            (total, order) => total + order.totalAmount,
            0
        );

        // Count total orders
        const totalOrders = await Order.countDocuments();

        // Count delivered orders
        const deliveredOrders = await Order.countDocuments({
            status: "delivered"
        });

        res.status(200).json({
            message: "Revenue data fetched successfully",
            totalRevenue,
            totalOrders,
            deliveredOrders
        });

    } catch (error) {
        next(error);
    }
};
