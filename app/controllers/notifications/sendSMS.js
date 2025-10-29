/**
 * Send SMS Controller
 * Portado de Base44: sendSMS.js
 * 
 * Envía SMS usando Twilio con soporte de templates
 */

const mongoose = require('mongoose');
const twilio = require('twilio');

// Configurar Twilio
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

/**
 * Enviar SMS
 * POST /api/sms/send
 */
exports.sendSMS = async (req, res) => {
  try {
    const { to, message, template_key, variables } = req.body;

    console.log('📱 [SendSMS] Sending SMS to:', to);

    // Validación
    if (!to || (!message && !template_key)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: to, message or template_key'
      });
    }

    if (!twilioClient) {
      return res.status(500).json({
        success: false,
        error: 'Twilio not configured'
      });
    }

    // Obtener template si se especificó
    let smsMessage = message;

    if (template_key) {
      console.log('📝 [SendSMS] Using template:', template_key);

      // TODO: Implementar modelo de SMS templates
      // Por ahora, usar templates hardcoded
      const templates = {
        'ride_confirmed': 'Your ride has been confirmed. Driver will arrive in {{eta}} minutes.',
        'ride_cancelled': 'Your ride has been cancelled. Reason: {{reason}}',
        'driver_assigned': 'Driver {{driver_name}} has been assigned to your ride.',
        'ride_completed': 'Your ride is complete. Total: ${{total}}. Thank you!',
        'payment_received': 'Payment of ${{amount}} received. Thank you!',
        'document_approved': 'Your {{document_type}} has been approved.',
        'document_rejected': 'Your {{document_type}} was rejected. Reason: {{reason}}'
      };

      if (templates[template_key]) {
        smsMessage = templates[template_key];

        // Reemplazar variables
        if (variables) {
          Object.keys(variables).forEach(key => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            smsMessage = smsMessage.replace(regex, variables[key]);
          });
        }
      } else {
        console.warn('⚠️ [SendSMS] Template not found:', template_key);
      }
    }

    console.log('📤 [SendSMS] Message:', smsMessage);

    // Enviar SMS
    const sms = await twilioClient.messages.create({
      body: smsMessage,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log('✅ [SendSMS] SMS sent:', sms.sid);

    return res.json({
      success: true,
      sid: sms.sid,
      status: sms.status,
      to: to
    });

  } catch (error) {
    console.error('❌ Send SMS error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Enviar SMS masivo
 * POST /api/sms/send-bulk
 */
exports.sendBulkSMS = async (req, res) => {
  try {
    const { recipients, message, template_key, variables } = req.body;

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Recipients array required'
      });
    }

    if (!twilioClient) {
      return res.status(500).json({
        success: false,
        error: 'Twilio not configured'
      });
    }

    console.log('📱 [SendBulkSMS] Sending to', recipients.length, 'recipients');

    const results = [];

    for (const recipient of recipients) {
      try {
        const mockReq = {
          body: {
            to: recipient,
            message,
            template_key,
            variables
          }
        };

        const mockRes = {
          json: (data) => data,
          status: (code) => ({ json: (data) => data })
        };

        const result = await exports.sendSMS(mockReq, mockRes);
        results.push({
          to: recipient,
          success: result.success,
          sid: result.sid
        });
      } catch (error) {
        results.push({
          to: recipient,
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;

    console.log('✅ [SendBulkSMS] Sent', successCount, '/', recipients.length);

    return res.json({
      success: true,
      total: recipients.length,
      successful: successCount,
      failed: recipients.length - successCount,
      results: results
    });

  } catch (error) {
    console.error('❌ Send bulk SMS error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
