// services/rewardCalculator.js
function calculateReward(stake, currentDate) {
    const { amount, interestRate, startDate, endDate, autoCompounding } = stake;
    const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
    const daysPassed = Math.min(Math.floor((currentDate - startDate) / (1000 * 60 * 60 * 24)), totalDays);

    const annualInterest = interestRate;
    const dailyInterestRate = annualInterest / 365;

    let reward;
    if (autoCompounding) {
        // Compound interest formula
        const principal = amount;
        const periods = daysPassed;
        reward = principal * (Math.pow(1 + dailyInterestRate, periods) - 1);
    } else {
        // Simple interest
        reward = amount * dailyInterestRate * daysPassed;
    }

    return reward;
}

module.exports = { calculateReward };