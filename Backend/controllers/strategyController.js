const Strategy = require('../models/strategyModel');
const asyncHandler = require('../utils/asyncHandler');

exports.getUserStrategies = asyncHandler(async (req, res) => {
    const strategies = await Strategy.findByUserId(req.user.id);
    res.json({ success: true, data: strategies });
});

exports.createStrategy = asyncHandler(async (req, res) => {
    const { name, instrument } = req.body;
    if (!name || !instrument) {
        res.status(400);
        throw new Error('Strategy name and instrument are required');
    }

    const stratId = await Strategy.create(req.user.id, req.body);
    res.status(201).json({
        success: true,
        message: 'Strategy created successfully!',
        strategyId: stratId
    });
});

exports.toggleStrategyStatus = asyncHandler(async (req, res) => {
    const { stratId } = req.params;
    const { status } = req.body; // 'running' or 'stopped'

    if (!['running', 'stopped'].includes(status)) {
        res.status(400);
        throw new Error("Status must be either 'running' or 'stopped'");
    }

    const updated = await Strategy.updateStatus(stratId, req.user.id, status);
    if (!updated) {
        res.status(404);
        throw new Error('Strategy not found or unauthorized');
    }

    res.json({ success: true, message: `Strategy status changed to ${status}` });
});