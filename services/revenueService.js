
import Order from "../models/Order.js";

// Get revenue statistics and graph data
export const getRevenueDataService = async () => {

    // Total revenue from delivered and paid orders
    const paidDeliveredOrders = await Order.find({
        status: "delivered",
        paymentStatus: "paid"
    });

    const totalRevenue = paidDeliveredOrders.reduce(
        (total, order) => total + order.totalAmount,
        0
    );

    // Total orders
    const totalOrders = await Order.countDocuments();

    // Delivered orders
    const deliveredOrders = await Order.countDocuments({
        status: "delivered"
    });

    // Cancelled orders
    const cancelledOrders = await Order.countDocuments({
        status: "cancelled"
    });

    // Average order value
    const averageOrderValue =
        paidDeliveredOrders.length > 0
            ? totalRevenue / paidDeliveredOrders.length
            : 0;

    // Last 6 months date range
    const today = new Date();

    const startDate = new Date(
        today.getFullYear(),
        today.getMonth() - 5,
        1
    );

    // Monthly sales aggregation
    const monthlyData = await Order.aggregate([
        {
            $match: {
                status: "delivered",
                paymentStatus: "paid",
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: {
                    year: { $year: "$createdAt" },
                    month: { $month: "$createdAt" }
                },
                sales: { $sum: "$totalAmount" }
            }
        },
        {
            $sort: {
                "_id.year": 1,
                "_id.month": 1
            }
        }
    ]);

    // Prepare all 6 months
    const monthlySales = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        const year = date.getFullYear();
        const month = date.getMonth() + 1;

        const found = monthlyData.find(
            (item) =>
                item._id.year === year &&
                item._id.month === month
        );

        monthlySales.push({
            month: date.toLocaleString("en-US", {
                month: "short"
            }),
            sales: found ? found.sales : 0
        });
    }

    // Order status aggregation
    const statusData = await Order.aggregate([
        {
            $group: {
                _id: "$status",
                count: { $sum: 1 }
            }
        }
    ]);

    // Pending orders from status aggregation
    const pendingOrders =
        statusData.find(
            (item) => item._id === "pending"
        )?.count || 0;

    const statuses = [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled"
    ];

    const orderStatus = statuses.map((status) => {
        const found = statusData.find(
            (item) => item._id === status
        );

        return {
            status,
            count: found ? found.count : 0
        };
    });

    return {
        totalRevenue,
        totalOrders,
        deliveredOrders,
        pendingOrders,
        cancelledOrders,
        averageOrderValue,
        monthlySales,
        orderStatus
    };
};
