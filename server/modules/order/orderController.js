const { newOrderService, getSingleOrderService, myOrderService, getAllOrderService, updateOrderService, deleteOrderService } = require('./orderService');

// Create New Order
exports.newOrder = async (req, res, next) => {
    try {
        const { shippingInfo, orderItems, paymentInfo, totalPrice } = req.body;
        const order = await newOrderService({ shippingInfo, orderItems, paymentInfo, totalPrice, user: req.user });
        res.status(201).json({ success: true, order });
    } catch (error) {
        next(error);
    }
};

// Get Single Order Details
exports.getSingleOrderDetails = async (req, res, next) => {
    try {
        const id = req.params.id;
        const order = await getSingleOrderService(id);
        res.status(200).json({ success: true, order });
    } catch (error) {
        next(error);
    }
};

// Get Logged In User Orders
exports.myOrders = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const orders = await myOrderService(userId);
        res.status(200).json({ success: true, orders });
    } catch (error) {
        next(error);
    }
};

// Get All Orders ---ADMIN
exports.getAllOrders = async (req, res, next) => {
    try {
        const ordersData = await getAllOrderService()
        res.status(201).json({ success: true, ordersData });
    } catch (error) {
        next(error);
    }
};

exports.updateOrder = async (req, res, next) => {
    const id = req.params.id
    try {
        await updateOrderService(id)
        res.status(201).json({ success: true });
    } catch (error) {
        next(error);
    }
};

// Delete Order ---ADMIN
exports.deleteOrder = async (req, res, next) => {
    const id = req.params.id
    try {
        await deleteOrderService(id)
        res.status(201).json({ success: true });
    } catch (error) {
        next(error);
    }
};
