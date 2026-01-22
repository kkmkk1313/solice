const Market = require('../../models/Market.js');

class MarketService {
    static async getAll() {
        return await Market.find({});
    }

    static async findByPair(pair) {
        return await Market.findOne({ pair: pair.toUpperCase() });
    }

    static async search(query) {
        const searchTerm = query.toLowerCase();
        return await Market.find({
            $or: [
                { pair: { $regex: searchTerm, $options: 'i' } },
                { name: { $regex: searchTerm, $options: 'i' } },
            ],
        });
    }

    static async sortBy(sortBy) {
        const sortOptions = {
            volume: { volume: -1 },
            change: { change: -1 },
            price: { price: -1 },
            'market-cap': { marketCap: -1 },
        };
        const sortField = sortOptions[sortBy] || { _id: 1 };
        return await Market.find({}).sort(sortField);
    }

    static async getMarketStats() {
        const allMarkets = await Market.find({});
        const totalMarketCap = allMarkets.reduce((sum, m) => sum + m.marketCap, 0);
        const totalVolume = allMarkets.reduce((sum, m) => sum + m.volume, 0);
        const topMarket = allMarkets.reduce((max, m) => (m.marketCap > max.marketCap ? m : max), allMarkets[0] || {});
        const bottomMarket = allMarkets.reduce((min, m) => (m.change < min.change ? m : min), allMarkets[0] || {});

        return {
            totalMarketCap,
            totalVolume,
            btcDominance: allMarkets.length ? ((topMarket.marketCap / totalMarketCap) * 100).toFixed(2) : 0,
            activePairs: allMarkets.length,
            topGainer: topMarket,
            topLoser: bottomMarket,
        };
    }

    static async generatePriceHistory(pair, interval = '1h', limit = 100) {
        const market = await this.findByPair(pair);
        if (!market) {
            throw new Error('Market not found');
        }

        const history = [];
        const now = new Date();

        for (let i = limit; i >= 0; i--) {
            const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
            const variation = (Math.random() - 0.5) * 0.1;
            const price = market.price * (1 + variation);
            history.push({
                timestamp: timestamp.toISOString(),
                open: price * 0.999,
                high: price * 1.002,
                low: price * 0.998,
                close: price,
                volume: Math.random() * 1000000,
            });
        }

        return {
            pair: pair.toUpperCase(),
            interval,
            data: history,
        };
    }
}

module.exports = { MarketService };