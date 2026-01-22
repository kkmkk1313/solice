const express = require('express');
const WalletController = require('./walletController');
const { isAuthenticatedUser } = require('../../middlewares/user_actions/auth');

const router = express.Router();

// Get wallet balances
router.route('/wallet/balances').get(isAuthenticatedUser, WalletController.getBalances);

// Get transaction history
router.route('/wallet/transactions').get(isAuthenticatedUser, WalletController.getTransactionHistory);

// Create deposit
router.route('/wallet/deposit').post(isAuthenticatedUser, WalletController.createDeposit);

// Create withdrawal
router.route('/wallet/withdraw').post(isAuthenticatedUser, WalletController.createWithdrawal);

// Get transaction details
router.route('/wallet/transaction/:transactionId').get(isAuthenticatedUser, WalletController.getTransactionDetails);

// Get wallet summary
router.route('/wallet/summary').get(isAuthenticatedUser, WalletController.getWalletSummary);

// Get specific coin balance
router.route('/wallet/coin/:coin').get(isAuthenticatedUser, WalletController.getCoinBalance);

// Update transaction status (admin)
router.route('/wallet/transaction/:transactionId/status')
  .put(isAuthenticatedUser,  WalletController.updateTransactionStatus);

module.exports = router;