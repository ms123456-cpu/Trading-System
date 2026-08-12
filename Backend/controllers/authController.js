const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// GENERATE Tokens
const generateAccessToken = (userId) => {
    return jwt.sign({id: userId}, process.env.JWT_SECRET, {expiresIn: '2m'});
};

const generateRefreshToken = (userId) => {
    return jwt.sign({id: userId}, process.env.REFRESH_SECRET, {expiresIn: '1d'});
};

// REGISTER: creates the user without returning a token
exports.register = async (req, res) => {
    const {username, password} = req.body;

    if(!username || !password) {
        return res.status(400).json({error:'Username and password are required'});
    }
    try {
        const existingUser = await User.findByUsername(username);
        if(existingUser) { 
            return res.status(409).json({error:'Username is already taken'}); 
        }

        const passwordHash = await bcrypt.hash(password, 10);
        await User.create(username, passwordHash);

        return res.status(201).json({message: 'User registered successfully!'});
    }
    catch(error) {
        console.error('Registration error:', error);
        res.status(500).json({error:'Server error during registration'});
    }
};

// LOGIN: authenticates user and returns JWT
exports.login = async (req, res) => {
    const {username, password} = req.body;

    if(!username || !password) {
        return res.status(400).json({error:'Username and password required'});
    }
    try {
        const user = await User.findByUsername(username);
        if(!user) {
            return res.status(401).json({error:'Invalid username or password'});
        }

        //verify password against stored hash
        const isPasswodValid = await bcrypt.compare(password, user.password_hash);
        if(!isPasswodValid) {
            return res.status(401).json({error:'Invlaid username or password'});
        }

        // Issue tokens
        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id);

        //Save refresh token 
        await User.saveRefreshToken(user.id, refreshToken);

        // Set Cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.json({ message:'Login Successful!', accessToken });
    }
    catch(error) {
        console.error('Login error:',error);
        return res.status(500).json({error:'Server error during login'});
    }
};

exports.refreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken) {
        return res.status(401).json({error: 'Refresh token missing'});
    }
    try {
        const user = await User.findByRefreshToken(refreshToken);
        if(!user) {
            return res.status(403).json({error: 'Invalid refresh token'}); 
        }

        jwt.verify(refreshToken, process.env.REFRESH_SECRET);
        const newAccessToken = generateAccessToken(user.id);
        return res.json({ accessToken: newAccessToken });
    }
    catch(error) {
        return res.status(500).json({error: 'Expired or invalid refresh token'});
    }
};

exports.logout = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken) {
        return res.status(401).json({error: 'Refresh token required'});
    }
    try {
        if(refreshToken) {
            const user = await User.findByRefreshToken(refreshToken);
            if(user) { await User.removeRefreshToken(user.id); }
        }

        res.clearCookie('refreshToken');
        return res.json({ message: 'Logged out Succesfully!'});
    }
    catch(error) {
        console.error('Logout error:', error.message);
        return res.status(500).json({error: 'Server error during logout'});
    }
};