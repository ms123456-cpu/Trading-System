const db = require('../config/db');

const Wallet = {
    async create(userId, initialBalance = 100000.00) {
        const [result] = await db.query('INSERT INTO Wallets (User_ID, balance) VALUES(?, ?)', 
        [userId, initialBalance]);
        return result.insertId;
    },
    async findByUserID(userID) {
        const [rows] = await db.query('SELECT * FROM wallets WHERE User_ID = ?', [userID]);
        return rows[0] || null;
    },
    async UpdateBalance(userID, newBalance) {
        const [result] = await db.query('UPDATE wallets SET balance = ? WHERE User_ID = ?',
        [newBalance, userID]);
        return result.affectedRows > 0;
    }
};
module.exports = Wallet;