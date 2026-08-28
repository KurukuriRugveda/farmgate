const express = require('express');
const router = express.Router();
const { createLot, getLots, getMyLots } = require('../controllers/lotController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createLot);
router.get('/', getLots);
router.get('/my-lots', protect, getMyLots);

module.exports = router;
