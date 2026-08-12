const bcrypt = require('bcryptjs');
const User = require('../models/userModel');

// REGISTER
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

        const saltRounds=10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        await User.create(username, passwordHash);
        return res.status(201).json({message: 'User registered successfully!'});
    }
    catch(error) {
        console.error('Registration error:', error);
        res.status(500).json({error:'Server error during registration'});
    }
};

// LOGIN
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

        return res.json({
            message:'Login Successful!',
            user: {id:user.id, username:user.username}
        });
    }
    catch(error) {
        console.error('Login error:',error);
        return res.status(500).json({error:'Server error during login'});
    }
};
