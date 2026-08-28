const express = require('express');
const router = express.Router();
const { getMarketTrends } = require('../controllers/marketController');
const { protect } = require('../middleware/authMiddleware');

router.get('/trends', protect, getMarketTrends);

module.exports = router;
