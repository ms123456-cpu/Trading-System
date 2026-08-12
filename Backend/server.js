require('dotenv').config();
const cors = require('cors');
const db = require('./config/db');
const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Route Middleware
app.use('/api/auth', authRoutes);

// check database connection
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
app.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`));
