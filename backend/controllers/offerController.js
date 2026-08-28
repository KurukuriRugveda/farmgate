const Offer = require('../models/Offer');
const CropLot = require('../models/CropLot');
const Notification = require('../models/Notification');

// @desc    Create a new offer for a crop lot
// @route   POST /api/offers
// @access  Private (Buyer only)
const createOffer = async (req, res) => {
  const { lotId, offeredPrice } = req.body;

  try {
    if (req.user.role !== 'Buyer') {
      return res.status(403).json({ message: 'Only buyers can make offers' });
    }

    const lot = await CropLot.findById(lotId);
    if (!lot) {
      return res.status(404).json({ message: 'Crop lot not found' });
    }

    // Check if buyer already made an offer on this lot
    const existingOffer = await Offer.findOne({ lotId, buyerId: req.user._id });
    if (existingOffer) {
      return res.status(400).json({ message: 'You have already made an offer on this lot. Please wait for the farmer to respond.' });
    }

    const offer = await Offer.create({
      lotId,
      buyerId: req.user._id,
      offeredPrice
    });

    await Notification.create({
      userId: lot.farmerId,
      message: `New offer of ₹${offeredPrice} received for your ${lot.cropName} from ${req.user.name}.`,
      type: 'OFFER_RECEIVED',
      relatedId: offer._id
    });

    res.status(201).json(offer);
  } catch (error) {
    console.error("Create Offer Error:", error);
    res.status(500).json({ message: 'Server error while creating offer' });
  }
};

// @desc    Get all offers for a specific crop lot
// @route   GET /api/offers/:lotId
// @access  Private (Farmer only)
const getOffersForLot = async (req, res) => {
  try {
    const lotId = req.params.lotId;
    const lot = await CropLot.findById(lotId);

    if (!lot) {
      return res.status(404).json({ message: 'Crop lot not found' });
    }

    // Ensure only the farmer who owns the lot can view its offers
    if (lot.farmerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only view offers for your own crop lots' });
    }

    // Populate buyerId to get the buyer's details
    const offers = await Offer.find({ lotId }).populate('buyerId', 'name email phone location');
    
    res.json(offers);
  } catch (error) {
    console.error("Get Offers Error:", error);
    res.status(500).json({ message: 'Server error while fetching offers' });
  }
};

// @desc    Update offer status (Accept/Reject)
// @route   PUT /api/offers/:id/status
// @access  Private (Farmer only)
const updateOfferStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    // Verify ownership
    const lot = await CropLot.findById(offer.lotId);
    if (lot.farmerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    offer.status = status;
    await offer.save();

    await Notification.create({
      userId: offer.buyerId,
      message: `Your offer for ${lot.cropName} was marked as ${status} by the farmer.`,
      type: 'OFFER_STATUS_CHANGED',
      relatedId: offer._id
    });

    res.json(offer);
  } catch (error) {
    console.error("Update Offer Status Error:", error);
    res.status(500).json({ message: 'Server error while updating status' });
  }
};

// @desc    Get all offers sent by a specific buyer
// @route   GET /api/offers/sent
// @access  Private (Buyer only)
const getSentOffers = async (req, res) => {
  try {
    if (req.user.role !== 'Buyer') {
      return res.status(403).json({ message: 'Only buyers can view sent offers' });
    }

    const offers = await Offer.find({ buyerId: req.user._id }).populate('lotId');
    res.json(offers);
  } catch (error) {
    console.error("Get Sent Offers Error:", error);
    res.status(500).json({ message: 'Server error while fetching sent offers' });
  }
};

module.exports = { createOffer, getOffersForLot, updateOfferStatus, getSentOffers };
