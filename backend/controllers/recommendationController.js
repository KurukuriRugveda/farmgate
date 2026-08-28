const { generateRecommendation } = require('../utils/recommendationEngine');
const CropLot = require('../models/CropLot');

// @desc    Get recommendation for a specific lot based on an offer price
// @route   POST /api/recommendations/analyze
// @access  Private (Farmer only)
const analyzeOffer = async (req, res) => {
  const { lotId, offerPrice, distanceKm } = req.body;

  try {
    const lot = await CropLot.findById(lotId);
    
    if (!lot) {
      return res.status(404).json({ message: 'Crop lot not found' });
    }

    // Security check: Only the farmer who owns the lot can analyze it
    if (lot.farmerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only analyze offers for your own crop lots' });
    }

    // Call our rule-based engine (now async with AI)
    const recommendation = await generateRecommendation(offerPrice, lot, distanceKm || 50);
    
    res.json(recommendation);

  } catch (error) {
    res.status(500).json({ message: 'Server error while analyzing offer' });
  }
};

module.exports = { analyzeOffer };
