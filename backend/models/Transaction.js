const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  offerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Offer', 
    required: true 
  },
  logisticsStatus: { 
    type: String, 
    enum: ['Pending', 'Shipped', 'Delivered'], 
    default: 'Pending' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['Pending', 'Completed', 'Refunded'], 
    default: 'Pending' 
  },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
