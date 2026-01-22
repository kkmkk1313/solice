const express = require("express");
const router = express.Router();

const { isAuthenticatedUser } = require('../middlewares/user_actions/auth');
const orderRoutes = require('../modules/order/orderRoute');
const productRoutes = require('../modules/product/productRoute');
const userRoutes = require('../modules/user/userRoute');
const walletRoutes = require('../modules/wallet/walletRoute');
const stakeRoutes = require('../modules/stake/stakeRoute');
const accessRoutes = require('../modules/access-control/accessRoute')

router.use('/order', isAuthenticatedUser, orderRoutes);
router.use('/product', isAuthenticatedUser, productRoutes);
router.use('/user', userRoutes);
router.use('/wallet', walletRoutes);
router.use('/stake', stakeRoutes);
router.use('access-control', accessRoutes)

module.exports = router;