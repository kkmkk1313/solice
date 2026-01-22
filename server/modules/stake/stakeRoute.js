const express = require('express');
const { stakeTokens, getMyStakes, withdrawStake } = require('./stakeController');
const { isAuthenticatedUser } = require('../../middlewares/user_actions/auth');

const router = express.Router();


router.route('/stake').post(isAuthenticatedUser, stakeTokens);
router.route('/stakes').get(isAuthenticatedUser, getMyStakes);
router.route('/stake/withdraw/:stakeId').post(isAuthenticatedUser, withdrawStake);

module.exports = router;