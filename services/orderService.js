
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// 1. Create Order
export const createOrderService = async (
    userId,
    selectedProductIds,
    deliveryDetails,
    paymentMethod
) => {
    if (
        !Array.isArray(selectedProductIds) ||
        selectedProductIds.length === 0
    ) {
        return {
            statusCode: 400,
            message: "Please select products to order"
        };
    }

    if (
        !deliveryDetails?.fullName ||
        !deliveryDetails?.phone ||
        !deliveryDetails?.address ||
        !deliveryDetails?.city ||
        !deliveryDetails?.state ||
        !deliveryDetails?.pincode
    ) {
        return {
            statusCode: 400,
            message: "Please provide complete delivery details"
        };
    }
if (!["COD", "DEMO"].includes(paymentMethod)) {
    return {
        statusCode: 400,
        message: "Invalid payment method"
    };
}

    const cart = await Cart.findOne({
        user: userId
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
        return {
            statusCode: 400,
            message: "Your cart is empty"
        };
    }

    const selectedIds = [
        ...new Set(selectedProductIds.map(id => id.toString()))
    ];

    const selectedItems = cart.items.filter(item =>
        selectedIds.includes(item.product?._id.toString())
    );

    if (selectedItems.length !== selectedIds.length) {
        return {
            statusCode: 404,
            message: "Some selected products were not found in cart"
        };
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of selectedItems) {
        const product = item.product;

        if (!product || product.isDeleted) {
            return {
                statusCode: 404,
                message: "Product not found"
            };
        }

        if (item.quantity > product.stock) {
            return {
                statusCode: 400,
                message: `Not enough stock for ${product.name}`
            };
        }

        orderItems.push({
            product: product._id,
            name: product.name,
              image: product.image,
            price: product.price,
            quantity: item.quantity
        });

        totalAmount += product.price * item.quantity;
    }

    // Reduce stock
    for (const item of selectedItems) {
        await Product.findByIdAndUpdate(
            item.product._id,
            {
                $inc: { stock: -item.quantity }
            }
        );
    }

    // Create order
   const order = await Order.create({
    user: userId,
    items: orderItems,
    deliveryDetails,
    paymentMethod,
    paymentStatus: paymentMethod === "DEMO" ? "paid" : "pending",
    totalAmount
});

    // Remove ordered products from cart
    cart.items = cart.items.filter(item =>
        !selectedIds.includes(item.product._id.toString())
    );

    await cart.save();

    return {
        statusCode: 201,
        message: "Order placed successfully",
        order
    };
};

// 2. Get My Orders
export const getMyOrdersService = async (userId) => {
    const orders = await Order.find({
        user: userId
    }).populate("items.product");

    return {
        statusCode: 200,
        message: "Orders fetched successfully",
        orders
    };
};

// 3. Get Single Order
export const getOrderByIdService = async (orderId, userId) => {
    const order = await Order.findOne({
        _id: orderId,
        user: userId
    }).populate("items.product");

    if (!order) {
        return {
            statusCode: 404,
            message: "Order not found"
        };
    }

    return {
        statusCode: 200,
        message: "Order fetched successfully",
        order
    };
};

// 4. Cancel Order
export const cancelOrderService = async (orderId, userId) => {
    const order = await Order.findOne({
        _id: orderId,
        user: userId
    });

    if (!order) {
        return {
            statusCode: 404,
            message: "Order not found"
        };
    }

    if (order.status !== "pending") {
        return {
            statusCode: 400,
            message: "Only pending orders can be cancelled"
        };
    }

    if (order.paymentStatus === "paid") {
        return {
            statusCode: 400,
            message: "Paid order cancellation requires refund processing"
        };
    }

    // Restore stock
    for (const item of order.items) {
        await Product.findByIdAndUpdate(
            item.product,
            {
                $inc: { stock: item.quantity }
            }
        );
    }

    order.status = "cancelled";
    await order.save();

    return {
        statusCode: 200,
        message: "Order cancelled successfully",
        order
    };
};

// 5. Get Recent Orders (Admin)
export const getRecentOrdersService = async () => {
    const orders = await Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5);

    return {
        statusCode: 200,
        message: "Recent orders fetched successfully",
        orders
    };
};

// 6. Get All Orders (Admin)
export const getAllOrdersService = async () => {
    const orders = await Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 });

    return {
        statusCode: 200,
        message: "All orders fetched successfully",
        orders
    };
};

// 7. Update Order Status (Admin)
export const updateOrderStatusService = async (orderId, newStatus) => {
    const allowedTransitions = {
        pending: ["confirmed", "cancelled"],
        confirmed: ["shipped", "cancelled"],
        shipped: ["delivered"],
        delivered: [],
        cancelled: []
    };

    const allowedStatuses = [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        return {
            statusCode: 400,
            message: "Invalid order status"
        };
    }
    
const order = await Order.findById(orderId)
  .populate("user", "name email");

    if (!order) {
        return {
            statusCode: 404,
            message: "Order not found"
        };
    }

    if (!allowedTransitions[order.status].includes(newStatus)) {
        return {
            statusCode: 400,
            message: `Cannot change order status from ${order.status} to ${newStatus}`
        };
    }

    if (newStatus === "cancelled" && order.paymentStatus === "paid") {
        return {
            statusCode: 400,
            message: "Paid order cancellation requires refund processing"
        };
    }

    // Restore stock when order is cancelled
    if (newStatus === "cancelled") {
        for (const item of order.items) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: { stock: item.quantity }
                }
            );
        }
    }

    order.status = newStatus;
  if (newStatus === "delivered" && order.paymentMethod === "COD") {
    order.paymentStatus = "paid";
}

await order.save();

return {
    statusCode: 200,
    message: "Order status updated successfully",
    order
};
};
