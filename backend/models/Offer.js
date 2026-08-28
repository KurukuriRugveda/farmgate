const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  lotId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'CropLot', 
    required: true 
  },
  buyerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  offeredPrice: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Accepted', 'Rejected', 'Countered', 'Expired'], 
    default: 'Pending' 
  },
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);
