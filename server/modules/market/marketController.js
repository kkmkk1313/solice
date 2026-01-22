const { MarketService } = require('./marketService');
const asyncErrorHandler = require('../../middlewares/helpers/asyncErrorHandler');

class MarketController {
  // Get all markets
  static getAllMarkets = asyncErrorHandler(async (req, res, next) => {
    const { search, sort, filter } = req.query;

    let markets = await MarketService.getAll();

    if (search) {
      markets = await MarketService.search(search);
    }

    if (sort) {
      markets = await MarketService.sortBy(sort);
    }

    res.json({
      success: true,
      data: {
        markets,
        total: markets.length,
        filters: { search, sort, filter },
      },
    });
  });

  // Get specific market by pair
  static getMarket = asyncErrorHandler(async (req, res, next) => {
    const { pair } = req.params;
    const market = await MarketService.findByPair(pair);
    if (!market) {
      return res.status(404).json({ success: false, error: 'Market not found' });
    }
    res.json({ success: true, data: market });
  });

  // Get market statistics
  static getMarketStats = asyncErrorHandler(async (req, res, next) => {
    const stats = await MarketService.getMarketStats();
    res.json({ success: true, data: stats });
  });

  // Get price history
  static getPriceHistory = asyncErrorHandler(async (req, res, next) => {
    const { pair } = req.params;
    const { interval = '1h', limit = 100 } = req.query;
    const history = await MarketService.generatePriceHistory(pair, interval, parseInt(limit));
    res.json({ success: true, data: history });
  });

  // Get top gainers
  static getTopGainers = asyncErrorHandler(async (req, res, next) => {
    const { limit = 10 } = req.query;
    const markets = await MarketService.getAll();

    const gainers = markets
      .filter(m => m.change > 0)
      .sort((a, b) => b.change - a.change)
      .slice(0, parseInt(limit));

    res.json({ success: true, data: gainers });
  });

  // Get top losers
  static getTopLosers = asyncErrorHandler(async (req, res, next) => {
    const { limit = 10 } = req.query;
    const markets = await MarketService.getAll();

    const losers = markets
      .filter(m => m.change < 0)
      .sort((a, b) => a.change - b.change)
      .slice(0, parseInt(limit));

    res.json({ success: true, data: losers });
  });

  // Get markets by volume
  static getMarketsByVolume = asyncErrorHandler(async (req, res, next) => {
    const { limit = 10 } = req.query;
    const markets = await MarketService.sortBy('volume');
    const topVolumeMarkets = markets.slice(0, parseInt(limit));
    res.json({ success: true, data: topVolumeMarkets });
  });

  // Search markets
  static searchMarkets = asyncErrorHandler(async (req, res, next) => {
    const { q: query } = req.query;
    if (!query || query.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Search query must be at least 2 characters' });
    }
    const results = await MarketService.search(query);
    res.json({ success: true, data: { results, query, total: results.length } });
  });

  // Get market ticker
  static getMarketTicker = asyncErrorHandler(async (req, res, next) => {
    const { pair } = req.params;
    const market = await MarketService.findByPair(pair);
    if (!market) {
      return res.status(404).json({ success: false, error: 'Market not found' });
    }
    const ticker = {
      pair: market.pair,
      price: market.price,
      change: market.change,
      changePercent: market.getChangePercentage(),
      high: market.high,
      low: market.low,
      volume: market.volume,
      volumeFormatted: market.getFormattedVolume(),
      lastUpdated: market.lastUpdated,
    };
    res.json({ success: true, data: ticker });
  });
}

module.exports = { MarketController };