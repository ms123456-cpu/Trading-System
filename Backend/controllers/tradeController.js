const Trade = require('../models/tradeModel');
const Wallet = require('../models/walletModel');
const asyncHandler = require('../utils/asyncHandler');

exports.getUserTrades = asyncHandler(async (req, res) => {
    const trades = await Trade.findByUserId(req.user.id);
    res.json({ success: true, data: trades });
});

exports.placeOrder = asyncHandler(async (req, res) => {
    const { symbol, action, quantity, price, orderType, stratId } = req.body;

    if (!symbol || !action || !quantity || !price) {
        res.status(400);
        throw new Error('Symbol, action, quantity, and price are required');
    }

    const orderValue = Number(quantity) * Number(price);

    // 1. Fetch user's wallet balance
    const wallet = await Wallet.findByUserID(req.user.id);
    if (!wallet) {
        res.status(404);
        throw new Error('Wallet not found');
    }

    const currentBalance = Number(wallet.balance);

    // 2. Process BUY or SELL logic
    if (action.toUpperCase() === 'BUY') {
        if (currentBalance < orderValue) {
            res.status(400);
            throw new Error(`Insufficient wallet balance. Needed: Rs.${orderValue}, Available: Rs.${currentBalance}`);
        }
        // Deduct balance for BUY
        await Wallet.UpdateBalance(req.user.id, currentBalance - orderValue);
    } else if (action.toUpperCase() === 'SELL') {
        // Add balance for SELL
        await Wallet.UpdateBalance(req.user.id, currentBalance + orderValue);
    }

    // 3. Insert Trade entry into database
    const tradeId = await Trade.create(req.user.id, {
        stratId: stratId || null,
        symbol,
        action: action.toUpperCase(),
        quantity,
        price,
        orderValue,
        orderType: orderType || 'MARKET',
        isLive: false,
        status: 'Filled'
    });

    res.status(201).json({
        success: true,
        message: `Order executed successfully!`,
        tradeId,
        newBalance: action.toUpperCase() === 'BUY' ? currentBalance - orderValue : currentBalance + orderValue
    });
});