const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Wallet = require('../models/walletModel');
const asyncHandler = require('../utils/asyncHandler');

// GENERATE Tokens
const generateAccessToken = (userId) => {
    return jwt.sign({id: userId}, process.env.JWT_SECRET, {expiresIn: '10m'});
};

const generateRefreshToken = (userId) => {
    return jwt.sign({id: userId}, process.env.REFRESH_SECRET, {expiresIn: '3d'});
};

// LOGIN / AUTO-REGISTER
exports.login = asyncHandler(async (req, res) => {
    const {username, password} = req.body;

    if(!username || !password) {
        return res.status(400).json({error:'Username and password are required'});
    }

    let user = await User.findByUsername(username);

    // Auto-register if user does not exist
    if(!user) {
        const passwordHash = await bcrypt.hash(password, 10);
        const newUserId = await User.create(username, passwordHash);

        // create default wallet
        await Wallet.create(newUserId, 100000.00);
        
        user = {User_ID: newUserId, username};
    }
    else {
        // Verfiy password for existing user
        const isPasswodValid = await bcrypt.compare(password, user.password_hash);
        if(!isPasswodValid) {
            return res.status(401).json({error:'Invlaid username or password'});
        }
    }

    // Issue tokens
    const accessToken = generateAccessToken(user.User_ID);
    const refreshToken = generateRefreshToken(user.User_ID);

    //Save refresh token 
    await User.saveRefreshToken(user.User_ID, refreshToken);

    // Set Cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000
    });

    return res.json({ message:'Authentication Successful!', accessToken, token: accessToken });
});

exports.refreshToken = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken) {
        return res.status(401).json({error: 'Refresh token missing'});
    }
     
    const user = await User.findByRefreshToken(refreshToken);
    if(!user) {
        return res.status(403).json({error: 'Invalid refresh token'}); 
    }

    // Verify Old Token
    jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    // Generate new tokens
    const newAccessToken = generateAccessToken(user.User_ID);
    const newRefreshToken = generateRefreshToken(user.User_ID);

    await User.saveRefreshToken(user.User_ID, newRefreshToken);

    // Overwrite cookie
    res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000
    });

    return res.json({ accessToken: newAccessToken, token: newAccessToken });
});

exports.logout = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if(refreshToken) {
        const user = await User.findByRefreshToken(refreshToken);
        if(user) { await User.removeRefreshToken(user.User_ID); }
    }

    res.clearCookie('refreshToken');
    return res.json({ message: 'Logged out Succesfully!'});
});