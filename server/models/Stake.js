const mongoose = require('mongoose');

const stakeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
        min: 0,
    },
    tokenType: {
        type: String,
        required: true,
    },
    startDate: {
        type: Date,
        default: Date.now,
    },
    endDate: {
        type: Date,
    },
    stakingPlan: {
        type: String, // e.g., 'basic', 'premium', 'long-term'
    },
    interestRate: {
        type: Number, // e.g., 0.05 for 5% annual
    },
    autoCompounding: {
        type: Boolean,
        default: false,
    },
    totalReward: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'withdrawn'],
        default: 'active',
    },
});

module.exports = mongoose.model('Stake', stakeSchema);