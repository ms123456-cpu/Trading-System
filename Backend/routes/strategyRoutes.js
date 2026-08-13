const express = require('express');
const router = express.Router();
const strategyController = require('../controllers/strategyController');
const verifyToken = require('../middleware/authMiddleware');

// All strategy routes require authentication
router.use(verifyToken);

router.get('/', strategyController.getUserStrategies);
router.post('/', strategyController.createStrategy);
router.patch('/:stratId/status', strategyController.toggleStrategyStatus);

module.exports = router;