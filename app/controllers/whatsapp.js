/**
 * WHATSAPP CONTROLLER
 * Maneja pedidos de taxi a través de WhatsApp usando Twilio
 */

const twilio = require('twilio');
const Trip = require('mongoose').model('trip');
const User = require('mongoose').model('user');
const Provider = require('mongoose').model('provider');
const Citytype = require('mongoose').model('city_type');
const City = require('mongoose').model('city');
const tripController = require('./trip');
const utils = require('./utils');

// Configuración de Twilio
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

// Inicializar cliente de Twilio (solo si las credenciales están disponibles)
let twilioClient = null;
if (accountSid && authToken) {
  twilioClient = twilio(accountSid, authToken);
}

// Almacenamiento en memoria para sesiones de conversación
// En producción, usar Redis o base de datos
const conversationStates = new Map();

// Estados de conversación
const STATES = {
  INITIAL: 'initial',
  WAITING_PICKUP: 'waiting_pickup',
  WAITING_DESTINATION: 'waiting_destination',
  WAITING_CONFIRMATION: 'waiting_confirmation',
  TRIP_REQUESTED: 'trip_requested',
  COMPLETED: 'completed'
};

/**
 * Obtener o crear sesión de usuario
 */
function getOrCreateSession(phoneNumber) {
  if (!conversationStates.has(phoneNumber)) {
    conversationStates.set(phoneNumber, {
      state: STATES.INITIAL,
      data: {},
      lastActivity: new Date()
    });
  }
  return conversationStates.get(phoneNumber);
}

/**
 * Limpiar sesiones antiguas (más de 30 minutos)
 */
function cleanupOldSessions() {
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
  for (const [phone, session] of conversationStates.entries()) {
    if (session.lastActivity < thirtyMinutesAgo) {
      conversationStates.delete(phone);
    }
  }
}

// Limpiar sesiones cada 5 minutos
setInterval(cleanupOldSessions, 5 * 60 * 1000);

/**
 * Extraer coordenadas de un mensaje
 */
function extractCoordinates(message) {
  // Buscar patrones de coordenadas: "-34.123, -56.456" o "lat: -34.123, lng: -56.456"
  const coordPattern = /(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/;
  const match = message.match(coordPattern);
  
  if (match) {
    return {
      latitude: parseFloat(match[1]),
      longitude: parseFloat(match[2])
    };
  }
  return null;
}

/**
 * Validar número de teléfono y obtener usuario
 */
async function getUserByPhone(phoneNumber) {
  try {
    // Limpiar número de teléfono (quitar "whatsapp:" y espacios)
    const cleanPhone = phoneNumber.replace('whatsapp:', '').replace(/\s+/g, '').replace('+', '');
    
    // Buscar usuario por teléfono
    const user = await User.findOne({
      $or: [
        { phone: cleanPhone },
        { phone: '+' + cleanPhone },
        { phone: cleanPhone.substring(cleanPhone.length - 10) } // Últimos 10 dígitos
      ],
      is_approved: 1
    });
    
    return user;
  } catch (error) {
    console.error('Error al buscar usuario:', error);
    return null;
  }
}

/**
 * Procesar mensaje entrante
 */
async function processMessage(from, message, mediaUrl = null) {
  const session = getOrCreateSession(from);
  session.lastActivity = new Date();
  
  const lowerMessage = message.toLowerCase().trim();
  
  // Comandos especiales
  if (lowerMessage === 'hola' || lowerMessage === 'empezar' || lowerMessage === 'inicio') {
    session.state = STATES.INITIAL;
    session.data = {};
    return {
      reply: '🚕 *¡Bienvenido a JoltCab!*\n\n' +
             'Puedo ayudarte a pedir un taxi.\n\n' +
             '📍 Para comenzar, envíame tu *ubicación de recogida* (puedes enviar tu ubicación o escribir la dirección).\n\n' +
             'También puedes escribir:\n' +
             '• "mis viajes" - Ver tus viajes recientes\n' +
             '• "ayuda" - Ver comandos disponibles'
    };
  }
  
  if (lowerMessage === 'ayuda' || lowerMessage === 'help') {
    return {
      reply: '📋 *Comandos disponibles:*\n\n' +
             '• "hola" - Iniciar pedido de taxi\n' +
             '• "mis viajes" - Ver viajes recientes\n' +
             '• "cancelar" - Cancelar proceso actual\n' +
             '• "estado" - Ver estado del viaje actual\n\n' +
             'Para pedir un taxi, simplemente escribe "hola" y sigue las instrucciones.'
    };
  }
  
  if (lowerMessage === 'cancelar' || lowerMessage === 'cancel') {
    session.state = STATES.INITIAL;
    session.data = {};
    return {
      reply: '❌ Proceso cancelado.\n\nEscribe "hola" cuando quieras pedir un taxi.'
    };
  }
  
  if (lowerMessage === 'mis viajes' || lowerMessage === 'viajes') {
    const user = await getUserByPhone(from);
    if (!user) {
      return {
        reply: '❌ No encontramos tu cuenta.\n\n' +
               'Por favor, regístrate primero en nuestra app o web.'
      };
    }
    
    // Obtener últimos 3 viajes
    const recentTrips = await Trip.find({ user_id: user._id })
      .sort({ created_at: -1 })
      .limit(3);
    
    if (recentTrips.length === 0) {
      return {
        reply: '📋 No tienes viajes registrados aún.\n\nEscribe "hola" para pedir tu primer taxi.'
      };
    }
    
    let reply = '🚕 *Tus últimos viajes:*\n\n';
    recentTrips.forEach((trip, index) => {
      const status = trip.is_trip_completed ? '✅ Completado' : 
                     trip.is_trip_cancelled ? '❌ Cancelado' : '🔄 En progreso';
      reply += `${index + 1}. ${status}\n`;
      reply += `   De: ${trip.source_address || 'N/A'}\n`;
      reply += `   A: ${trip.destination_address || 'N/A'}\n`;
      reply += `   Fecha: ${new Date(trip.created_at).toLocaleDateString()}\n\n`;
    });
    
    return { reply };
  }
  
  // Flujo de creación de viaje
  switch (session.state) {
    case STATES.INITIAL:
      // Verificar si el usuario está registrado
      const user = await getUserByPhone(from);
      if (!user) {
        return {
          reply: '❌ No encontramos tu cuenta.\n\n' +
                 'Por favor, regístrate primero en nuestra app o sitio web:\n' +
                 '👉 https://joltcab.com/register\n\n' +
                 'Una vez registrado, podrás pedir taxis por WhatsApp.'
        };
      }
      
      session.data.user = user;
      session.state = STATES.WAITING_PICKUP;
      
      return {
        reply: '📍 *Ubicación de recogida*\n\n' +
               'Por favor, envíame tu ubicación de recogida.\n\n' +
               'Puedes:\n' +
               '• Enviar tu ubicación actual (botón de ubicación 📍)\n' +
               '• Escribir la dirección completa\n' +
               '• Enviar coordenadas (ej: -34.123, -56.456)'
      };
    
    case STATES.WAITING_PICKUP:
      // Procesar ubicación de recogida
      const coords = extractCoordinates(message);
      
      if (coords) {
        session.data.pickup = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          address: message
        };
      } else {
        session.data.pickup = {
          address: message,
          latitude: null, // Se puede geocodificar después
          longitude: null
        };
      }
      
      session.state = STATES.WAITING_DESTINATION;
      
      return {
        reply: '✅ Ubicación de recogida guardada.\n\n' +
               '📍 *Destino*\n\n' +
               'Ahora, ¿a dónde vas?\n\n' +
               'Puedes:\n' +
               '• Escribir la dirección de destino\n' +
               '• Enviar coordenadas\n' +
               '• Escribir "omitir" si decides el destino después'
      };
    
    case STATES.WAITING_DESTINATION:
      // Procesar destino
      if (lowerMessage === 'omitir' || lowerMessage === 'skip') {
        session.data.destination = {
          address: 'Destino por definir',
          latitude: null,
          longitude: null
        };
      } else {
        const destCoords = extractCoordinates(message);
        
        if (destCoords) {
          session.data.destination = {
            latitude: destCoords.latitude,
            longitude: destCoords.longitude,
            address: message
          };
        } else {
          session.data.destination = {
            address: message,
            latitude: null,
            longitude: null
          };
        }
      }
      
      session.state = STATES.WAITING_CONFIRMATION;
      
      return {
        reply: '📋 *Resumen de tu viaje:*\n\n' +
               `📍 Desde: ${session.data.pickup.address}\n` +
               `📍 Hasta: ${session.data.destination.address}\n\n` +
               '💰 El precio se calculará al finalizar el viaje.\n\n' +
               '¿Confirmas el pedido?\n' +
               'Responde "SI" para confirmar o "NO" para cancelar.'
      };
    
    case STATES.WAITING_CONFIRMATION:
      if (lowerMessage === 'si' || lowerMessage === 'sí' || lowerMessage === 'confirmar' || lowerMessage === 'ok') {
        // Crear el viaje
        try {
          const tripData = await createTripFromWhatsApp(session.data);
          
          if (tripData.success) {
            session.state = STATES.TRIP_REQUESTED;
            session.data.tripId = tripData.trip_id;
            
            return {
              reply: '✅ *¡Viaje solicitado con éxito!*\n\n' +
                     '🚕 Estamos buscando un conductor cercano...\n\n' +
                     `📱 Número de viaje: #${tripData.trip_id}\n\n` +
                     'Te notificaremos cuando un conductor acepte tu viaje.\n\n' +
                     'Escribe "estado" para ver el estado de tu viaje.'
            };
          } else {
            session.state = STATES.INITIAL;
            return {
              reply: `❌ Error al crear el viaje: ${tripData.message || 'Error desconocido'}\n\n` +
                     'Por favor, intenta nuevamente escribiendo "hola".'
            };
          }
        } catch (error) {
          console.error('Error al crear viaje:', error);
          session.state = STATES.INITIAL;
          return {
            reply: '❌ Ocurrió un error al procesar tu solicitud.\n\n' +
                   'Por favor, intenta nuevamente escribiendo "hola".'
          };
        }
      } else if (lowerMessage === 'no' || lowerMessage === 'cancelar') {
        session.state = STATES.INITIAL;
        session.data = {};
        return {
          reply: '❌ Viaje cancelado.\n\nEscribe "hola" cuando quieras pedir un taxi.'
        };
      } else {
        return {
          reply: 'Por favor, responde "SI" para confirmar o "NO" para cancelar.'
        };
      }
    
    case STATES.TRIP_REQUESTED:
      // Usuario ya tiene un viaje en progreso
      const currentTrip = await Trip.findById(session.data.tripId);
      
      if (!currentTrip) {
        session.state = STATES.INITIAL;
        return {
          reply: '❌ No encontramos tu viaje.\n\nEscribe "hola" para pedir un nuevo taxi.'
        };
      }
      
      let statusMessage = '🚕 *Estado de tu viaje:*\n\n';
      
      if (currentTrip.is_trip_completed) {
        statusMessage += '✅ *Viaje completado*\n\n';
        statusMessage += `💰 Total: $${currentTrip.total_fare || 'N/A'}\n\n`;
        statusMessage += '¡Gracias por usar JoltCab!\n\n';
        statusMessage += 'Escribe "hola" para pedir otro taxi.';
        session.state = STATES.INITIAL;
      } else if (currentTrip.is_trip_cancelled) {
        statusMessage += '❌ *Viaje cancelado*\n\n';
        statusMessage += 'Escribe "hola" para pedir un nuevo taxi.';
        session.state = STATES.INITIAL;
      } else if (currentTrip.is_provider_accepted) {
        const provider = await Provider.findById(currentTrip.provider_id);
        statusMessage += '🚗 *Conductor asignado*\n\n';
        statusMessage += `👨‍✈️ Conductor: ${provider ? provider.first_name : 'N/A'}\n`;
        statusMessage += `🚗 Vehículo: ${provider ? provider.car_model : 'N/A'}\n`;
        statusMessage += `📱 Teléfono: ${provider ? provider.phone : 'N/A'}\n`;
      } else {
        statusMessage += '🔍 *Buscando conductor...*\n\n';
        statusMessage += 'Pronto te asignaremos un conductor.';
      }
      
      return { reply: statusMessage };
    
    default:
      return {
        reply: 'No entendí tu mensaje.\n\nEscribe "hola" para pedir un taxi o "ayuda" para ver comandos.'
      };
  }
}

/**
 * Crear viaje desde WhatsApp
 */
async function createTripFromWhatsApp(sessionData) {
  try {
    const user = sessionData.user;
    
    // Buscar tipo de servicio predeterminado
    const citytype = await Citytype.findOne({ 
      is_business: 1 
    }).sort({ _id: 1 });
    
    if (!citytype) {
      return {
        success: false,
        message: 'No hay servicios disponibles en tu área'
      };
    }
    
    // Preparar datos del viaje
    const tripData = {
      user_id: user._id,
      service_type_id: citytype._id,
      source_address: sessionData.pickup.address,
      destination_address: sessionData.destination.address,
      latitude: sessionData.pickup.latitude || 0,
      longitude: sessionData.pickup.longitude || 0,
      destination_latitude: sessionData.destination.latitude || 0,
      destination_longitude: sessionData.destination.longitude || 0,
      payment_mode: 1, // Cash por defecto
      trip_type: 0,
      is_whatsapp_request: true
    };
    
    return new Promise((resolve) => {
      tripController.create_trip(user, 0, citytype._id, tripData, (response) => {
        resolve(response);
      });
    });
    
  } catch (error) {
    console.error('Error en createTripFromWhatsApp:', error);
    return {
      success: false,
      message: error.message
    };
  }
}

/**
 * Enviar mensaje de WhatsApp
 */
async function sendWhatsAppMessage(to, message) {
  if (!twilioClient) {
    console.log('Twilio no configurado. Mensaje:', message);
    return { success: false, error: 'Twilio no configurado' };
  }
  
  try {
    const result = await twilioClient.messages.create({
      from: whatsappNumber,
      to: to,
      body: message
    });
    
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('Error al enviar WhatsApp:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Webhook para recibir mensajes
 * IMPORTANTE: Valida que la petición venga de Twilio
 */
exports.webhook = async function (req, res) {
  try {
    // Validar firma de Twilio para seguridad
    if (accountSid && authToken) {
      const twilioSignature = req.headers['x-twilio-signature'];
      
      // Construir URL correctamente en entorno con proxy (Replit)
      // Forzar HTTPS ya que Replit usa proxy
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
      const host = req.get('host');
      const url = `${protocol}://${host}${req.originalUrl}`;
      
      console.log('🔍 Validando firma Twilio:', { url, hasSignature: !!twilioSignature });
      
      const isValid = twilio.validateRequest(
        authToken,
        twilioSignature,
        url,
        req.body
      );
      
      if (!isValid) {
        console.error('❌ Firma de Twilio inválida - URL:', url);
        console.error('Headers:', JSON.stringify(req.headers, null, 2));
        return res.status(403).send('Forbidden - Invalid Twilio signature');
      }
      
      console.log('✅ Firma de Twilio validada correctamente');
    }
    
    const from = req.body.From; // whatsapp:+1234567890
    const message = req.body.Body || '';
    const mediaUrl = req.body.MediaUrl0 || null;
    
    console.log('📱 WhatsApp recibido:', { from, message });
    
    // Procesar mensaje
    const response = await processMessage(from, message, mediaUrl);
    
    // Crear respuesta TwiML
    const MessagingResponse = twilio.twiml.MessagingResponse;
    const twiml = new MessagingResponse();
    twiml.message(response.reply);
    
    res.type('text/xml').send(twiml.toString());
    
  } catch (error) {
    console.error('Error en webhook WhatsApp:', error);
    
    const MessagingResponse = twilio.twiml.MessagingResponse;
    const twiml = new MessagingResponse();
    twiml.message('❌ Ocurrió un error. Por favor, intenta nuevamente.');
    
    res.type('text/xml').send(twiml.toString());
  }
};

/**
 * Notificar actualización de viaje por WhatsApp
 */
exports.notifyTripUpdate = async function (trip, message) {
  try {
    const user = await User.findById(trip.user_id);
    if (!user || !user.phone) {
      return { success: false, error: 'Usuario sin teléfono' };
    }
    
    const whatsappNumber = 'whatsapp:+' + user.country_phone_code + user.phone;
    return await sendWhatsAppMessage(whatsappNumber, message);
    
  } catch (error) {
    console.error('Error al notificar por WhatsApp:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Test endpoint para enviar mensajes
 * SOLO PARA DESARROLLO - Requiere autenticación en producción
 */
exports.sendTest = async function (req, res) {
  try {
    // Desactivar en producción si no hay autenticación
    if (process.env.NODE_ENV === 'production' && !req.session?.admin) {
      return res.status(403).json({
        success: false,
        error: 'Endpoint solo disponible para administradores autenticados'
      });
    }
    
    const { to, message } = req.body;
    
    if (!to || !message) {
      return res.json({
        success: false,
        message: 'Faltan parámetros: to y message'
      });
    }
    
    const result = await sendWhatsAppMessage(to, message);
    res.json(result);
    
  } catch (error) {
    res.json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
