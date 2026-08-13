const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', tradeController.getUserTrades);
router.post('/order', tradeController.placeOrder);

module.exports = router;