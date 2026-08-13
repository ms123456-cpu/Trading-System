const db = require('../config/db');

const Trade = {
    async findByUserId(userId) {
        const [rows] = await db.query('SELECT * FROM Trades WHERE User_ID = ? ORDER BY placed_at DESC', [userId]);
        return rows;
    },

    async create(userId, tradeData) {
        const {
            stratId = null, symbol, action, quantity, price, orderValue, orderType, isLive = false, status = 'Filled'
        } = tradeData;

        const [result] = await db.query(
            `INSERT INTO Trades 
            (User_ID, Strat_ID, symbol, action, quantity, price, order_value, order_type, is_live, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, stratId, symbol, action, quantity, price, orderValue, orderType, isLive, status]
        );
        return result.insertId;
    }
};

module.exports = Trade;