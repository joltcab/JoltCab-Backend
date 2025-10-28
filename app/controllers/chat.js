/**
 * Chat Controller - Chat en Tiempo Real Usuario-Conductor
 */

const mongoose = require('mongoose');
const Trip = mongoose.model('trip');
const User = mongoose.model('user');
const Provider = mongoose.model('provider');

// Modelo de mensaje de chat (en memoria o MongoDB)
const ChatMessage = mongoose.model('chat_message') || mongoose.model('chat_message', new mongoose.Schema({
  trip_id: { type: mongoose.Schema.Types.ObjectId, ref: 'trip', required: true },
  sender_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  sender_type: { type: String, enum: ['user', 'provider'], required: true },
  message: { type: String, required: true },
  message_type: { type: String, enum: ['text', 'location', 'image'], default: 'text' },
  is_read: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
}));

/**
 * Enviar mensaje
 */
exports.sendMessage = async (req, res) => {
  try {
    const { trip_id, sender_id, sender_type, message, message_type } = req.body;

    if (!trip_id || !sender_id || !sender_type || !message) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Missing required fields'
      });
    }

    // Verificar que el viaje existe
    const trip = await Trip.findById(trip_id);
    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    // Crear mensaje
    const chatMessage = new ChatMessage({
      trip_id,
      sender_id,
      sender_type,
      message,
      message_type: message_type || 'text',
      created_at: new Date()
    });

    await chatMessage.save();

    // Obtener información del remitente
    let senderInfo;
    if (sender_type === 'user') {
      const user = await User.findById(sender_id);
      senderInfo = {
        name: `${user.first_name} ${user.last_name}`,
        picture: user.picture
      };
    } else {
      const provider = await Provider.findById(sender_id);
      senderInfo = {
        name: `${provider.first_name} ${provider.last_name}`,
        picture: provider.picture
      };
    }

    // Emitir mensaje por Socket.IO
    if (global.io) {
      global.io.emit(`chat:${trip_id}`, {
        message_id: chatMessage._id,
        trip_id,
        sender_id,
        sender_type,
        sender_name: senderInfo.name,
        sender_picture: senderInfo.picture,
        message,
        message_type: chatMessage.message_type,
        created_at: chatMessage.created_at,
        is_read: false
      });
    }

    // Enviar push notification al receptor
    const receiverId = sender_type === 'user' ? trip.confirmed_provider : trip.user_id;
    const receiver = sender_type === 'user' ? 
      await Provider.findById(receiverId) : 
      await User.findById(receiverId);

    if (receiver && receiver.device_token) {
      const utils = require('./utils');
      utils.sendPushNotification(
        sender_type === 'user' ? constant_json.PROVIDER_UNIQUE_NUMBER : constant_json.USER_UNIQUE_NUMBER,
        receiver.device_type,
        receiver.device_token,
        'NEW_CHAT_MESSAGE',
        constant_json.PUSH_NOTIFICATION_SOUND_FILE_IN_IOS,
        {
          trip_id,
          sender_name: senderInfo.name,
          message: message.substring(0, 100)
        }
      );
    }

    res.json({
      success: true,
      message_id: chatMessage._id,
      created_at: chatMessage.created_at
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending message'
    });
  }
};

/**
 * Obtener historial de chat
 */
exports.getChatHistory = async (req, res) => {
  try {
    const { trip_id, limit, offset } = req.body;

    if (!trip_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id is required'
      });
    }

    const messages = await ChatMessage.find({ trip_id })
      .sort({ created_at: -1 })
      .limit(limit || 50)
      .skip(offset || 0);

    // Obtener información de los remitentes
    const messagesWithSenderInfo = await Promise.all(
      messages.map(async (msg) => {
        let senderInfo;
        if (msg.sender_type === 'user') {
          const user = await User.findById(msg.sender_id);
          senderInfo = {
            name: user ? `${user.first_name} ${user.last_name}` : 'Usuario',
            picture: user?.picture
          };
        } else {
          const provider = await Provider.findById(msg.sender_id);
          senderInfo = {
            name: provider ? `${provider.first_name} ${provider.last_name}` : 'Conductor',
            picture: provider?.picture
          };
        }

        return {
          message_id: msg._id,
          sender_id: msg.sender_id,
          sender_type: msg.sender_type,
          sender_name: senderInfo.name,
          sender_picture: senderInfo.picture,
          message: msg.message,
          message_type: msg.message_type,
          is_read: msg.is_read,
          created_at: msg.created_at
        };
      })
    );

    res.json({
      success: true,
      messages: messagesWithSenderInfo.reverse(), // Orden cronológico
      total: messages.length
    });

  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting chat history'
    });
  }
};

/**
 * Marcar mensajes como leídos
 */
exports.markAsRead = async (req, res) => {
  try {
    const { trip_id, user_id } = req.body;

    if (!trip_id || !user_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id and user_id are required'
      });
    }

    // Marcar todos los mensajes del viaje que NO son del usuario como leídos
    await ChatMessage.updateMany(
      {
        trip_id,
        sender_id: { $ne: user_id },
        is_read: false
      },
      {
        $set: { is_read: true }
      }
    );

    // Emitir evento de lectura
    if (global.io) {
      global.io.emit(`chat:read:${trip_id}`, {
        user_id,
        timestamp: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Messages marked as read'
    });

  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking messages as read'
    });
  }
};

/**
 * Obtener mensajes no leídos
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const { trip_id, user_id } = req.body;

    if (!trip_id || !user_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id and user_id are required'
      });
    }

    const unreadCount = await ChatMessage.countDocuments({
      trip_id,
      sender_id: { $ne: user_id },
      is_read: false
    });

    res.json({
      success: true,
      unread_count: unreadCount
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting unread count'
    });
  }
};

/**
 * Indicador de escritura (typing)
 */
exports.setTyping = async (req, res) => {
  try {
    const { trip_id, user_id, is_typing } = req.body;

    if (!trip_id || !user_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id and user_id are required'
      });
    }

    // Emitir evento de escritura
    if (global.io) {
      global.io.emit(`chat:typing:${trip_id}`, {
        user_id,
        is_typing: is_typing !== false
      });
    }

    res.json({
      success: true
    });

  } catch (error) {
    console.error('Set typing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting typing status'
    });
  }
};

module.exports = exports;
