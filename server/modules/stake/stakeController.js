const asyncErrorHandler = require('../../middlewares/helpers/asyncErrorHandler');
const { createMixedStake, getUserStakes, withdrawStake } = require('./stakeService');

// Stake tokens
exports.stakeTokens = asyncErrorHandler(async (req, res, next) => {
    const { amount, tokenType, durationDays, stakingPlan, autoCompounding } = req.body;
    const userId = req.user.id;

    const newStake = await createMixedStake(
        userId,
        amount,
        tokenType,
        durationDays,
        stakingPlan,
        autoCompounding
    );

    res.status(201).json({ success: true, stake: newStake });
});

// Get user's stakes
exports.getMyStakes = asyncErrorHandler(async (req, res, next) => {
    const userId = req.user.id;
    const stakes = await getUserStakes(userId);
    res.status(200).json({ success: true, stakes });
});

// Withdraw stake
exports.withdrawStake = asyncErrorHandler(async (req, res, next) => {
    const { stakeId } = req.params;
    const userId = req.user.id;

    const result = await withdrawStake(stakeId, userId);
    res.status(200).json({ success: true, reward: result.reward, message: 'Stake withdrawn' });
});