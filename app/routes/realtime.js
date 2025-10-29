/**
 * Realtime Routes
 */

const connectionController = require('../controllers/realtime/realtimeConnection');
const chatController = require('../controllers/realtime/realtimeChat');
const dashboardController = require('../controllers/realtime/realtimeDashboard');

module.exports = function(io) {
  connectionController.handleConnection(io);
  chatController.handleChat(io);
  dashboardController.handleDashboard(io);
  
  console.log('✅ Realtime WebSocket configured');
};
