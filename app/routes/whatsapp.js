/**
 * WHATSAPP ROUTES
 * Rutas para integración con WhatsApp vía Twilio
 */

module.exports = function(app) {
  const whatsappController = require('../controllers/whatsapp');

  /**
   * POST /whatsapp/webhook
   * Webhook para recibir mensajes de WhatsApp
   * Este endpoint debe ser configurado en Twilio Console
   */
  app.post('/whatsapp/webhook', whatsappController.webhook);

  /**
   * POST /whatsapp/send-test
   * Endpoint de prueba para enviar mensajes
   * Requiere: { to: 'whatsapp:+1234567890', message: 'Texto' }
   */
  app.post('/whatsapp/send-test', whatsappController.sendTest);

  /**
   * GET /whatsapp/status
   * Verificar estado de la configuración
   */
  app.get('/whatsapp/status', (req, res) => {
    const configured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
    
    res.json({
      success: true,
      configured: configured,
      whatsappNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
      message: configured 
        ? 'WhatsApp configurado correctamente'
        : 'Falta configurar credenciales de Twilio'
    });
  });
};
