/**
 * Chat Message Model
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ChatMessageSchema = new Schema({
  trip_id: {
    type: Schema.Types.ObjectId,
    ref: 'trip',
    required: true,
    index: true
  },
  sender_id: {
    type: Schema.Types.ObjectId,
    required: true,
    index: true
  },
  sender_type: {
    type: String,
    enum: ['user', 'provider'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  message_type: {
    type: String,
    enum: ['text', 'location', 'image'],
    default: 'text'
  },
  is_read: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Índices compuestos para búsquedas eficientes
ChatMessageSchema.index({ trip_id: 1, created_at: -1 });
ChatMessageSchema.index({ trip_id: 1, sender_id: 1 });
ChatMessageSchema.index({ trip_id: 1, is_read: 1 });

mongoose.model('chat_message', ChatMessageSchema);
