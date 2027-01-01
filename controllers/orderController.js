
import {
    createOrderService,
    getMyOrdersService,
    getOrderByIdService,
    cancelOrderService,
    getRecentOrdersService,
    getAllOrdersService,
    updateOrderStatusService
} from "../services/orderService.js";

// 1. Create Order
export const createOrder = async (req, res, next) => {
    try {
        const result = await createOrderService(
            req.user._id,
            req.body.selectedProductIds,
            req.body.deliveryDetails,
            req.body.paymentMethod
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.order && { order: result.order })
        });
    } catch (error) {
        next(error);
    }
};

// 2. Get My Orders
export const getMyOrders = async (req, res, next) => {
    try {
        const result = await getMyOrdersService(req.user._id);

        res.status(result.statusCode).json({
            message: result.message,
            orders: result.orders
        });
    } catch (error) {
        next(error);
    }
};

// 3. Get Single Order
export const getOrderById = async (req, res, next) => {
    try {
        const result = await getOrderByIdService(
            req.params.id,
            req.user._id
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.order && { order: result.order })
        });
    } catch (error) {
        next(error);
    }
};

// 4. Cancel Order
export const cancelOrder = async (req, res, next) => {
    try {
        const result = await cancelOrderService(
            req.params.id,
            req.user._id
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.order && { order: result.order })
        });
    } catch (error) {
        next(error);
    }
};

// 5. Get Recent Orders (Admin)
export const getRecentOrders = async (req, res, next) => {
    try {
        const result = await getRecentOrdersService();

        res.status(result.statusCode).json({
            message: result.message,
            orders: result.orders
        });
    } catch (error) {
        next(error);
    }
};

// 6. Get All Orders (Admin)
export const getAllOrders = async (req, res, next) => {
    try {
        const result = await getAllOrdersService();

        res.status(result.statusCode).json({
            message: result.message,
            orders: result.orders
        });
    } catch (error) {
        next(error);
    }
};

// 7. Update Order Status (Admin)
export const updateOrderStatus = async (req, res, next) => {
    try {
        const result = await updateOrderStatusService(
            req.params.id,
            req.body.status
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.order && { order: result.order })
        });
    } catch (error) {
        next(error);
    }
};
