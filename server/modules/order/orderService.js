const asyncErrorHandler = require("../../middlewares/helpers/asyncErrorHandler");
const Order = require("../../models/orderModel");
const ErrorHandler = require("../../utils/errorHandler");
const sendEmail = require("../../utils/sendEmail");

// Create New Order
exports.newOrderService = asyncErrorHandler(async (req) => {
    const { shippingInfo, orderItems, paymentInfo, totalPrice } = req;

    const orderExist = await Order.findOne({ paymentInfo });

    if (orderExist) {
        throw new ErrorHandler("Order Already Placed", 400);
    }

    const order = await Order.create({
        shippingInfo,
        orderItems,
        paymentInfo,
        totalPrice,
        paidAt: Date.now(),
        user: req.user._id,
    });

    await sendEmail({
        email: req.user.email,
        templateId: process.env.SENDGRID_ORDER_TEMPLATEID,
        data: {
            name: req.user.name,
            shippingInfo,
            orderItems,
            totalPrice,
            oid: order._id,
        },
    });

    return order;
});

// Get Single Order Details
exports.getSingleOrderService = asyncErrorHandler(async (id) => {
    const order = await Order.findById(id).populate("user", "name email");
    if (!order) {
        throw new ErrorHandler("Order Not Found", 404);
    }
    return order;
});

// Get Logged In User Orders
exports.myOrderService = asyncErrorHandler(async (userId) => {
    const orders = await Order.find({ user: userId });
    if (!orders || orders.length === 0) {
        throw new ErrorHandler("Order Not Found", 404);
    }
    return orders;
});

// Get All Orders ---ADMIN
exports.getAllOrderService = asyncErrorHandler(async (req) => {
    const orders = await Order.find();

    if (!orders) {
        throw new ErrorHandler("Order Not Found", 404);
    }

    let totalAmount = 0;
    orders.forEach((order) => {
        totalAmount += order.totalPrice;
    });

    return { orders, totalAmount }
});

exports.updateOrderService = asyncErrorHandler(async (id) => {
    const order = await Order.findById(id);

    if (!order) {
        throw new ErrorHandler("Order Not Found", 404);
    }

    if (order.orderStatus === "Delivered") {
        throw new ErrorHandler("Already Delivered", 400);
    }

    if (req.body.status === "Shipped") {
        order.shippedAt = Date.now();
        order.orderItems.forEach(async (i) => {
            await updateStock(i.product, i.quantity);
        });
    }

    order.orderStatus = req.body.status;
    if (req.body.status === "Delivered") {
        order.deliveredAt = Date.now();
    }

    await order.save({ validateBeforeSave: false });

    return;
});

async function updateStock(id, quantity) {
    const product = await Product.findById(id);
    product.stock -= quantity;
    await product.save({ validateBeforeSave: false });
}

// Delete Order ---ADMIN
exports.deleteOrderService = asyncErrorHandler(async (id) => {
    const order = await Order.findById(id);

    if (!order) {
        return next(new ErrorHandler("Order Not Found", 404));
    }

    await order.remove();

    return;
});
