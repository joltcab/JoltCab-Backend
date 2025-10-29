/**
 * Realtime Chat Controller
 */

const mongoose = require('mongoose');

exports.handleChat = (io) => {
  io.on('connection', (socket) => {
    socket.on('send_message', async (data) => {
      const { ride_id, sender_id, message } = data;
      
      const ChatMessage = mongoose.model('chat_message');
      const msg = await ChatMessage.create({ ride_id, sender_id, message, timestamp: new Date() });
      
      io.to(`ride_${ride_id}`).emit('new_message', msg);
    });
  });
};
