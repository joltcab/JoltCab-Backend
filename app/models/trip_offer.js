/**
 * Trip Offer Model - Para sistema de negociación (InDrive style)
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TripOfferSchema = new Schema({
  trip_id: {
    type: Schema.Types.ObjectId,
    ref: 'trip',
    required: true,
    index: true
  },
  provider_id: {
    type: Schema.Types.ObjectId,
    ref: 'provider',
    required: true,
    index: true
  },
  offered_price: {
    type: Number,
    required: true
  },
  message: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'expired'],
    default: 'pending',
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  },
  expires_at: {
    type: Date,
    index: true
  },
  accepted_at: {
    type: Date
  },
  rejected_at: {
    type: Date
  }
});

// Índices compuestos
TripOfferSchema.index({ trip_id: 1, status: 1 });
TripOfferSchema.index({ provider_id: 1, status: 1, created_at: -1 });
TripOfferSchema.index({ trip_id: 1, offered_price: 1 });

mongoose.model('trip_offer', TripOfferSchema);
