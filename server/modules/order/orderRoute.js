const express = require('express');
const { newOrder, getSingleOrderDetails, myOrders, getAllOrders, updateOrder, deleteOrder } = require('./orderController');
const { authorizeRoles } = require('../../middlewares/user_actions/auth');

const router = express.Router();

router.route('/new').post(newOrder);
router.route('/:id').get(getSingleOrderDetails);
router.route('/me').get(myOrders);

router.route('/admin/orders').get(authorizeRoles("admin"), getAllOrders);

router.route('/admin/order/:id')
    .put(authorizeRoles("admin"), updateOrder)
    .delete(authorizeRoles("admin"), deleteOrder);

module.exports = router;