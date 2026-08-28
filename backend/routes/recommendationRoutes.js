const express = require('express');
const router = express.Router();
const { analyzeOffer } = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');

// Route to analyze an offer and get a recommendation
router.post('/analyze', protect, analyzeOffer);

module.exports = router;
