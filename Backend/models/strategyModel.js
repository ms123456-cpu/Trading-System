const db = require('../config/db');

const Strategy = {

    // Fetch all strategies of a user
    async findByUserID(userId) {
        const [rows] = await db.query('SELECT * FROM strategies WHERE User_ID = ?', [userId]);
        return rows; 
    },

    // Create a new strategy
    async create(userId, strategyData) {
        const { name, instrument, indicator, time_frame, rsi_period,
        over_bought, over_sold, fast_period, slow_period } = strategyData;
        
        const [result] = await db.query (
        'INSERT INTO strategies (User_ID, name, instrument, indicator, time_frame, rsi_period, over_bought, over_sold, fast_period, slow_period) VALUES(?,?,?,?,?,?,?,?,?,?)',
        [userId, name, instrument, indicator, time_frame, rsi_period, over_bought, over_sold, fast_period, slow_period]);
    },

    // Toggle Strategy Status 
    async updateStatus(stratId, userId, status) {
        const [result] = await db.query('UPDATE strategies SET status = ? WHERE Strat_ID = ? and User_ID = ?',
        [status, stratId, userId]);
        return result.affectedRows > 0;
    }
};
module.exports = Strategy;
