const { WalletService, TransactionService } = require('./walletService');
const asyncErrorHandler = require('../../middlewares/helpers/asyncErrorHandler');

class WalletController {
  // Get wallet balances
  static getBalances = asyncErrorHandler(async (req, res) => {
    const userId = req.user?.userId || 'demo-user';

    const balances = WalletService.getBalances(userId);

    res.json({
      success: true,
      data: balances,
    });
  });

  // Get transaction history
  static getTransactionHistory = asyncErrorHandler(async (req, res) => {
    const { type, status, limit = 50 } = req.query;
    const userId = req.user?.userId || 'demo-user';

    const transactions = TransactionService.getTransactionHistory(userId, {
      type,
      status,
      limit,
    });

    res.json({
      success: true,
      data: {
        transactions,
        total: transactions.length,
        filters: { type, status, limit },
      },
    });
  });

  // Create deposit transaction
  static createDeposit = asyncErrorHandler(async (req, res) => {
    const { coin, amount, network, txHash } = req.body;
    const userId = req.user?.userId || 'demo-user';

    if (!coin || !amount || !network) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: coin, amount, network',
      });
    }

    const transaction = TransactionService.create({
      userId,
      type: 'deposit',
      coin: coin.toUpperCase(),
      amount: parseFloat(amount),
      network,
      txHash: txHash || `dep_${Date.now()}`,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Deposit transaction created',
      data: transaction,
    });
  });

  // Create withdrawal transaction
  static createWithdrawal = asyncErrorHandler(async (req, res) => {
    const { coin, amount, address, network } = req.body;
    const userId = req.user?.userId || 'demo-user';

    if (!coin || !amount || !address || !network) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: coin, amount, address, network',
      });
    }

    const wallet = WalletService.getWallet(userId);
    const balance = wallet.getBalance(coin);

    if (balance.available < parseFloat(amount)) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient balance for withdrawal',
      });
    }

    const transaction = TransactionService.create({
      userId,
      type: 'withdraw',
      coin: coin.toUpperCase(),
      amount: parseFloat(amount),
      address,
      network,
      txHash: `wit_${Date.now()}`,
      status: 'pending',
    });

    WalletService.lockBalance(userId, coin, parseFloat(amount));

    res.status(201).json({
      success: true,
      message: 'Withdrawal transaction created',
      data: transaction,
    });
  });

  // Get transaction details
  static getTransactionDetails = asyncErrorHandler(async (req, res) => {
    const { transactionId } = req.params;
    const userId = req.user?.userId || 'demo-user';

    const transaction = TransactionService.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    if (transaction.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized to view this transaction',
      });
    }

    res.json({
      success: true,
      data: transaction,
    });
  });

  // Get wallet summary
  static getWalletSummary = asyncErrorHandler(async (req, res) => {
    const userId = req.user?.userId || 'demo-user';

    const balances = WalletService.getBalances(userId);
    const recentTransactions = TransactionService.getTransactionHistory(userId, { limit: 10 });

    const totalValue = balances.totalValue;
    const assetCount = balances.balances.length;
    const topAsset =
      balances.balances.reduce(
        (max, balance) => (balance.valueUSD > max.valueUSD ? balance : max),
        { valueUSD: 0 }
      );

    res.json({
      success: true,
      data: {
        totalValue,
        assetCount,
        topAsset,
        recentTransactions: recentTransactions.slice(0, 5),
        balances: balances.balances,
      },
    });
  });

  // Get specific coin balance
  static getCoinBalance = asyncErrorHandler(async (req, res) => {
    const { coin } = req.params;
    const userId = req.user?.userId || 'demo-user';

    const wallet = WalletService.getWallet(userId);
    const balance = wallet.getBalance(coin);

    res.json({
      success: true,
      data: balance,
    });
  });

  // Update transaction status (admin)
  static updateTransactionStatus = asyncErrorHandler(async (req, res) => {
    const { transactionId } = req.params;
    const { status, txHash, confirmations } = req.body;

    const transaction = TransactionService.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    const updatedTransaction = TransactionService.update(transactionId, {
      status,
      txHash: txHash || transaction.txHash,
      confirmations: confirmations || transaction.confirmations,
    });

    if (status === 'completed') {
      if (transaction.type === 'deposit') {
        WalletService.addBalance(transaction.userId, transaction.coin, transaction.amount);
      } else if (transaction.type === 'withdraw') {
        WalletService.subtractBalance(transaction.userId, transaction.coin, transaction.amount, true);
      }
    }

    res.json({
      success: true,
      message: 'Transaction status updated',
      data: updatedTransaction,
    });
  });
}

module.exports = WalletController;