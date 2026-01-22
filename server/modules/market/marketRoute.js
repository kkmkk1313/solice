const express = require('express');
const router = express.Router();
const { MarketController } = require('./marketController');

// Get all markets
router.get('/', MarketController.getAllMarkets);

// Get market by pair
router.get('/:pair', MarketController.getMarket);

// Get market stats
router.get('/stats', MarketController.getMarketStats);

// Get price history
router.get('/:pair/history', MarketController.getPriceHistory);

// Get top gainers
router.get('/top/gainers', MarketController.getTopGainers);

// Get top losers
router.get('/top/losers', MarketController.getTopLosers);

// Get markets by volume
router.get('/volume', MarketController.getMarketsByVolume);

// Search markets
router.get('/search', MarketController.searchMarkets);

// Get market ticker (24h stats)
router.get('/:pair/ticker', MarketController.getMarketTicker);

module.exports = router;