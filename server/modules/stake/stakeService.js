const Stake = require('../../models/Stake');
const {calculateReward } = require("./rewardCalculator")

const getInterestRateByPlan = (plan) => {
    const plans = {
        basic: 0.05,
        premium: 0.1,
        longTerm: 0.15,
    };
    return plans[plan] || 0.05;
};

// Create a new stake with flexible plan
async function createMixedStake(userId, amount, tokenType, durationDays, plan = 'basic', autoCompounding = false) {
    const interestRate = getInterestRateByPlan(plan);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + durationDays);

    const newStake = await Stake.create({
        user: userId,
        amount,
        tokenType,
        startDate,
        endDate,
        stakingPlan: plan,
        interestRate,
        autoCompounding,
        totalReward: 0,
    });

    return newStake;
}

// Get all stakes of a user
async function getUserStakes(userId) {
    return await Stake.find({ user: userId });
}

// Withdraw and calculate rewards
async function withdrawStake(stakeId, userId) {
    const stake = await Stake.findById(stakeId);
    if (!stake || stake.user.toString() !== userId.toString()) {
        throw new Error('Stake not found or unauthorized');
    }
    if (stake.status !== 'active') {
        throw new Error('Stake already withdrawn or completed');
    }

    const now = new Date();
    const reward = calculateReward(stake, now);

    // Update stake status
    stake.status = 'withdrawn';
    stake.totalReward = reward;
    await stake.save();

    // TODO: Update user token balance here, e.g.,
    // await addTokens(userId, stake.tokenType, stake.amount + reward);

    return { stake, reward };
}

module.exports = {
    createMixedStake,
    getUserStakes,
    withdrawStake,
};