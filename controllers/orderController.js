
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
        const selectedIds = [...new Set(selectedProductIds.map(id => id.toString()))];

        const selectedItems = cart.items.filter(item =>
            selectedIds.includes(item.product?._id.toString())
        );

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
