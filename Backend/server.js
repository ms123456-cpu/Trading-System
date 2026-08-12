require('dotenv').config();
const cors = require('cors');
const db = require('./config/db');
const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorMiddleware');

// 
const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(errorHandler);

// Route Middleware
app.use('/api/auth', authRoutes);

// Test database connection
async function testDbConnection()
{
    try {
        const connection = await db.getConnection();
        console.log('Successfully connected to MYSQL database!');
        connection.release(); // return connection to pool
    }
    catch(error) {
        console.error('MYSQL connection failed: ', error.message);
    }
}

testDbConnection();
app.listen(5000, () => console.log('Server running on port 5000'));
