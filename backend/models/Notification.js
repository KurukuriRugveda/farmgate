const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['OFFER_RECEIVED', 'OFFER_STATUS_CHANGED', 'SYSTEM'], 
    default: 'SYSTEM' 
  },
  relatedId: { type: mongoose.Schema.Types.ObjectId }, // E.g., Offer ID or Lot ID
  read: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
