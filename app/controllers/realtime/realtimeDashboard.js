/**
 * Realtime Dashboard Controller
 */

exports.handleDashboard = (io) => {
  io.on('connection', (socket) => {
    socket.on('subscribe_dashboard', (userId) => {
      socket.join(`dashboard_${userId}`);
    });
  });
};

exports.emitDashboardUpdate = (io, userId, data) => {
  io.to(`dashboard_${userId}`).emit('dashboard_update', data);
};
