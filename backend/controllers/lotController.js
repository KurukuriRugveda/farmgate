const CropLot = require('../models/CropLot');

// @desc    Create a new crop lot
// @route   POST /api/lots
// @access  Private (Farmer only)
const createLot = async (req, res) => {
  const { cropName, quantity, quality, expectedPrice, location, storageAvailable, transportAvailable, harvestDate } = req.body;

  try {
    if (req.user.role !== 'Farmer') {
      return res.status(403).json({ message: 'Only Farmers can create crop lots' });
    }

    const lot = await CropLot.create({
      farmerId: req.user._id,
      cropName,
      quantity,
      quality,
      expectedPrice,
      location,
      storageAvailable: storageAvailable || false,
      transportAvailable: transportAvailable || false,
      harvestDate: harvestDate || Date.now(),
    });

    res.status(201).json(lot);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create crop lot' });
  }
};

// @desc    Get all available lots
// @route   GET /api/lots
// @access  Public (Buyers use this to browse)
const getLots = async (req, res) => {
  try {
    // Populate farmer info so buyers see who is selling
    const lots = await CropLot.find({ status: 'Available' }).populate('farmerId', 'name location');
    res.json(lots);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch lots' });
  }
};

// @desc    Get lots by logged in farmer
// @route   GET /api/lots/my-lots
// @access  Private (Farmer only)
const getMyLots = async (req, res) => {
  try {
    const lots = await CropLot.find({ farmerId: req.user._id });
    res.json(lots);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your lots' });
  }
};

module.exports = { createLot, getLots, getMyLots };
