require('dotenv').config();

const cors = require('cors');
const express = require('express');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// create a reusable mysql pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
});

// check database connection
async function testDbConnection()
{
    try{
        const connection = await db.getConnection();
        console.log('Successfully connected to MYSQL database!');
        connection.release(); // return connection to pool
    }
    catch(error){
        console.error('MYSQL connection failed: ', error.message);
    }
}

// REGISTER ROUTE 
app.post('/api/auth/register', async (req, res) => {
    const {username, password} = req.body;
    if(!username || !password){
        return res.status(400).json({error:'Username and password are required'});
    }
    try{
        const [existingUsers] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
        if(existingUsers.length > 0){ 
            return res.status(409).json({error:'Username is already taken'}); 
        }
        const saltRounds=10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        await db.query('INSERT INTO users (username, password_hash) VALUES(?,?)', [username, passwordHash]);
        return res.status(201).json({message: 'User registered successfully!'});
    }
    catch(error){
        console.error('Registration error:', error);
        res.status(500).json({error:'Server error during registration'});
    }
});

// LOGIN ROUTE 
app.post('/api/auth/login', async (req, res) => {
    const {username, password} = req.body;
    if(!username || !password){
        return res.status(400).json({error:'Username and password required'});
    }
    try{
        const [users] = await db.query('SELECT * FROM users WHERE username = ?',[username]);
        if(users.length===0){
            return res.status(401).json({error:'Invalid username or password'});
        }
        const user = users[0];
        //verify password against stored hash
        const isPasswodValid = await bcrypt.compare(password, user.password_hash);
        if(!isPasswodValid){
            return res.status(401).json({error:'Invlaid username or password'});
        }
        return res.json({
            message:'Login Successful!',
            user: {id:user.id, username:user.username}
        });
    }
    catch(error){
        console.error('Login error:',error);
        return res.status(500).json({error:'Server error during login'});
    }
})

testDbConnection();
app.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`));
