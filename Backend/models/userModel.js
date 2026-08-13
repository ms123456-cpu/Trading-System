const db = require('../config/db');

const User = {
    async findByUsername(username) {
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0] || null;
    },
    async create(username, passwordHash) {
        const [result] = await db.query('INSERT INTO users(username, password_hash) VALUES(?, ?)', 
        [username, passwordHash]);
        return result.insertId;
    },
    async saveRefreshToken(userId, token) {
        await db.query('UPDATE users SET refresh_token = ? WHERE User_ID = ?', [token, userId]);
    },
    async findByRefreshToken(token) {
        const [rows] = await db.query('SELECT * FROM users WHERE refresh_token = ?', [token]);
        return rows[0] || null;
    },
    async removeRefreshToken(userId) {
        await db.query('UPDATE users SET refresh_token = NULL WHERE User_ID = ?', [userId]);
    }
};

module.exports = User;