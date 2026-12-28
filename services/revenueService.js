
import Order from "../models/Order.js";

// Get revenue statistics
export const getRevenueDataService = async () => {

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

    return {
        totalRevenue,
        totalOrders,
        deliveredOrders
    };
};
