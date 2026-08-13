require('dotenv').config();
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const express = require('express');
const cookieParser = require('cookie-parser');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const strategyRoutes = require('./routes/strategyRoutes');
const tradeRoutes = require('./routes/tradeRoutes');

const errorHandler = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '../Frontend')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/strategies', strategyRoutes);
app.use('/api/trades', tradeRoutes);

// Fallback route to serve HTML
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../Frontend/HomePage.html'));
});

// Centralized Error Handler
app.use(errorHandler);

// Test database connection
async function testDbConnection() {
    try {
        const connection = await db.getConnection();
        console.log('Successfully connected to MYSQL database!');
        connection.release();
    } catch (error) {
        console.error('MYSQL connection failed: ', error.message);
    }
}

testDbConnection();
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));