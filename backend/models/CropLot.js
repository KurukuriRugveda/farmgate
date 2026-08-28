const mongoose = require('mongoose');

const cropLotSchema = new mongoose.Schema({
  farmerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  cropName: { type: String, required: true },
  quantity: { type: Number, required: true }, // Unit can be kg/tons
  quality: { type: String, required: true }, // E.g., 'Grade A', 'Fair'
  expectedPrice: { type: Number, required: true }, // Expected price per unit
  location: { type: String, required: true },
  storageAvailable: { type: Boolean, default: false },
  transportAvailable: { type: Boolean, default: false },
  harvestDate: { type: Date, default: Date.now },
  status: { 
    type: String, 
    enum: ['Available', 'Sold', 'In-Transit'], 
    default: 'Available' 
  },
}, { timestamps: true });

module.exports = mongoose.model('CropLot', cropLotSchema);
