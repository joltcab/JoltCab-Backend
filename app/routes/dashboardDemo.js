/**
 * Dashboard Demo Route (Sin autenticación para testing)
 */

const path = require('path');

module.exports = function(app) {
  
  // Ruta de demo sin autenticación
  app.get('/dashboard-demo', (req, res) => {
    res.sendFile(path.join(__dirname, '../views/dashboard-demo.html'));
  });

  console.log('✅ Dashboard Demo route configured');
};
