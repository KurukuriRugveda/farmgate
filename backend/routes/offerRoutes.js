const express = require('express');
const router = express.Router();
const { createOffer, getOffersForLot, updateOfferStatus, getSentOffers } = require('../controllers/offerController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createOffer);
router.get('/sent', protect, getSentOffers);
router.get('/:lotId', protect, getOffersForLot);
router.put('/:id/status', protect, updateOfferStatus);

module.exports = router;
