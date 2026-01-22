const mongoose = require('mongoose');

const MarketSchema = new mongoose.Schema({
  pair: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  change: {
    type: Number,
    required: true
  },
  volume: {
    type: Number,
    required: true,
    min: 0
  },
  high: {
    type: Number,
    required: true
  },
  low: {
    type: Number,
    required: true
  },
  marketCap: {
    type: Number,
    required: true,
    min: 0
  },
  sparkline: {
    type: [Number],
    default: []
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Market', MarketSchema);