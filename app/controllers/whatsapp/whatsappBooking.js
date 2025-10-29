/**
 * WhatsApp Booking Controller
 * Portado de Base44: whatsappBooking.js
 * 
 * Procesa reservas de viajes por WhatsApp usando IA
 * Extrae:
 * - Dirección de recogida
 * - Dirección de destino
 * - Precio ofrecido (opcional)
 * - Hora programada (opcional)
 */

const mongoose = require('mongoose');
const OpenAI = require('openai');
const twilio = require('twilio');

// Configurar OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Configurar Twilio
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

/**
 * Procesar booking por WhatsApp
 * POST /api/whatsapp/booking
 */
exports.processWhatsAppBooking = async (req, res) => {
  try {
    const { user_email, phone, message } = req.body;

    console.log('📱 [WhatsAppBooking] Processing booking from:', phone);
    console.log('📝 [WhatsAppBooking] Message:', message);

    // Validación
    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        error: 'Phone and message required'
      });
    }

    // 1. Usar IA para extraer información de la solicitud
    const extractPrompt = `Extract booking information from this WhatsApp message:

"${message}"

Extract:
- Pickup location (address or place name)
- Dropoff location (address or place name)
- Offered price (if mentioned, extract number only)
- Scheduled time (if mentioned, convert to ISO 8601 format)

Respond with ONLY valid JSON:
{
  "pickup": "extracted pickup location",
  "dropoff": "extracted dropoff location",
  "price": 25.50 or null,
  "scheduled_time": "ISO 8601 datetime" or null,
  "confidence": 0.95
}

If information is unclear or missing, set confidence lower.
If no price is mentioned, set price to null.
If no time is mentioned, set scheduled_time to null.`;

    console.log('🤖 [WhatsAppBooking] Calling OpenAI for extraction...');

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at extracting ride booking information from WhatsApp messages. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: extractPrompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const extraction = JSON.parse(completion.choices[0].message.content);

    console.log('✅ [WhatsAppBooking] Extraction result:', extraction);

    // 2. Validar confianza
    if (extraction.confidence < 0.7) {
      console.log('⚠️ [WhatsAppBooking] Low confidence, sending help message');

      if (twilioClient) {
        await twilioClient.messages.create({
          body: `❌ No pude entender tu solicitud. Por favor usa este formato:

📍 *Desde:* [dirección de recogida]
📍 *Hasta:* [dirección de destino]
💰 *Mi oferta:* [precio] (opcional)

Ejemplo:
Desde: Aeropuerto Atlanta
Hasta: Lenox Square Mall
Mi oferta: $25`,
          from: process.env.TWILIO_WHATSAPP_NUMBER,
          to: `whatsapp:${phone}`
        });
      }

      return res.json({
        success: false,
        error: 'Low confidence extraction',
        confidence: extraction.confidence
      });
    }

    // 3. Buscar o crear usuario
    const User = mongoose.model('user');
    let user;

    if (user_email) {
      user = await User.findOne({ email: user_email });
    } else {
      // Buscar por teléfono
      user = await User.findOne({ phone: phone });
    }

    if (!user) {
      // Crear usuario temporal
      user = await User.create({
        phone: phone,
        name: `WhatsApp User ${phone.slice(-4)}`,
        type: 'user',
        status: 'active',
        email: `whatsapp_${phone.replace(/\+/g, '')}@temp.joltcab.com`
      });
      console.log('✅ [WhatsAppBooking] Temporary user created:', user._id);
    }

    // 4. Crear el viaje
    const Request = mongoose.model('request');
    const ride = await Request.create({
      user: user._id,
      pickup_location: extraction.pickup,
      destination_location: extraction.dropoff,
      s_latitude: 0, // TODO: Geocode con Google Maps
      s_longitude: 0,
      d_latitude: 0,
      d_longitude: 0,
      passenger_offer: extraction.price || null,
      status: 'requested',
      is_schedule_trip: !!extraction.scheduled_time,
      server_start_time_for_schedule: extraction.scheduled_time ? new Date(extraction.scheduled_time) : null,
      booking_source: 'whatsapp',
      created_at: new Date()
    });

    console.log('✅ [WhatsAppBooking] Ride created:', ride._id);

    // 5. Intentar asignar conductor automáticamente (solo si no es programado)
    if (!extraction.scheduled_time) {
      try {
        console.log('🎯 [WhatsAppBooking] Attempting auto-assign...');
        
        // TODO: Implementar auto-assign
        // const assignController = require('../trips/assignDriver');
        // await assignController.assignDriver(...);
        
      } catch (assignError) {
        console.log('⚠️ [WhatsAppBooking] Could not auto-assign driver:', assignError.message);
      }
    }

    // 6. Enviar confirmación por WhatsApp
    const confirmationMessage = `✅ *Viaje Solicitado*

📍 Desde: ${extraction.pickup}
📍 Hasta: ${extraction.dropoff}
${extraction.price ? `💰 Tu oferta: $${extraction.price}` : '💰 Precio: A calcular'}
${extraction.scheduled_time ? `🕐 Hora: ${new Date(extraction.scheduled_time).toLocaleString()}` : '🕐 Ahora'}

⏳ Buscando conductor disponible...

ID del viaje: ${ride._id}`;

    if (twilioClient) {
      await twilioClient.messages.create({
        body: confirmationMessage,
        from: process.env.TWILIO_WHATSAPP_NUMBER,
        to: `whatsapp:${phone}`
      });
      console.log('✅ [WhatsAppBooking] Confirmation sent via WhatsApp');
    }

    // 7. Crear notificación en la app
    try {
      const Notification = mongoose.model('notification');
      await Notification.create({
        user: user._id,
        type: 'ride_request',
        title: '🚗 Viaje Solicitado por WhatsApp',
        message: `Desde ${extraction.pickup} hasta ${extraction.dropoff}`,
        data: { ride_id: ride._id },
        read: false
      });
    } catch (notifError) {
      console.error('⚠️ Error creating notification:', notifError);
    }

    console.log('🎉 [WhatsAppBooking] Booking completed successfully');

    return res.json({
      success: true,
      ride: {
        id: ride._id,
        pickup: extraction.pickup,
        dropoff: extraction.dropoff,
        price: extraction.price,
        scheduled_time: extraction.scheduled_time,
        status: 'requested',
        confidence: extraction.confidence
      }
    });

  } catch (error) {
    console.error('❌ WhatsApp booking error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to process booking'
    });
  }
};

/**
 * Webhook de Twilio para mensajes entrantes
 * POST /api/whatsapp/webhook
 */
exports.twilioWebhook = async (req, res) => {
  try {
    const { From, Body } = req.body;

    console.log('📨 [TwilioWebhook] Message from:', From);
    console.log('📝 [TwilioWebhook] Body:', Body);

    // Extraer número de teléfono (remover "whatsapp:")
    const phone = From.replace('whatsapp:', '');

    // Procesar el mensaje como booking
    const mockReq = {
      body: {
        phone: phone,
        message: Body
      }
    };

    const mockRes = {
      json: (data) => data,
      status: (code) => ({ json: (data) => data })
    };

    await exports.processWhatsAppBooking(mockReq, mockRes);

    // Responder a Twilio (200 OK)
    return res.status(200).send('OK');

  } catch (error) {
    console.error('❌ Twilio webhook error:', error);
    return res.status(200).send('OK'); // Siempre responder 200 a Twilio
  }
};

/**
 * Enviar mensaje de WhatsApp
 * POST /api/whatsapp/send
 */
exports.sendWhatsAppMessage = async (req, res) => {
  try {
    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        error: 'Phone and message required'
      });
    }

    if (!twilioClient) {
      return res.status(503).json({
        success: false,
        error: 'WhatsApp service not configured'
      });
    }

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: `whatsapp:${phone}`
    });

    console.log('✅ [SendWhatsApp] Message sent:', result.sid);

    return res.json({
      success: true,
      message_sid: result.sid
    });

  } catch (error) {
    console.error('❌ Send WhatsApp message error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
