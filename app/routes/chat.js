/**
 * Chat Routes
 */

const chat = require('../controllers/chat');

module.exports = function(app) {
  
  // Enviar mensaje
  app.route('/chat/send').post(chat.sendMessage);
  
  // Obtener historial de chat
  app.route('/chat/history').post(chat.getChatHistory);
  
  // Marcar como leído
  app.route('/chat/read').post(chat.markAsRead);
  
  // Obtener contador de no leídos
  app.route('/chat/unread').post(chat.getUnreadCount);
  
  // Indicador de escritura
  app.route('/chat/typing').post(chat.setTyping);

  console.log('✅ Chat routes configured');
};
