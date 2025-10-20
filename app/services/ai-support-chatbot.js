/**
 * Chatbot de Soporte Técnico con IA
 * Conoce todo el sistema JoltCab - roles, funciones, flujos
 * Multilingüe (Español e Inglés)
 */

const aiClient = require('./ai-client');

/**
 * Conocimiento base del sistema JoltCab
 */
const JOLTCAB_KNOWLEDGE = `
# JOLTCAB - PLATAFORMA DE RIDE-SHARING

## ROLES EN EL SISTEMA:

1. **USUARIOS (Pasajeros)**
   - Pueden solicitar viajes desde app móvil o WhatsApp
   - Ver historial de viajes
   - Calificar conductores
   - Agregar métodos de pago (tarjeta, efectivo, wallet)
   - Aplicar códigos de referidos
   - Soporte 24/7 vía chat

2. **CONDUCTORES (Providers)**
   - Aceptar/rechazar solicitudes de viaje
   - Ver earnings y estadísticas
   - Recibir pagos semanales
   - Sistema de rating
   - Disponibilidad on/off
   - Notificaciones en tiempo real

3. **ADMIN**
   - Dashboard completo de analytics
   - Gestión de usuarios y conductores
   - Configuración de precios y zonas
   - Reportes y estadísticas
   - Gestión de pagos y comisiones
   - Sistema de soporte tickets

4. **DISPATCHERS**
   - Asignar viajes manualmente
   - Monitor en tiempo real
   - Comunicación con conductores

5. **PARTNERS (Hoteles)**
   - Solicitar taxis para huéspedes
   - Cuenta corporativa
   - Facturación especial

6. **CORPORATE**
   - Múltiples usuarios bajo una empresa
   - Reportes de gastos
   - Centro de costos

## FUNCIONALIDADES PRINCIPALES:

### SISTEMA DE VIAJES:
- Solicitud desde app o WhatsApp
- Asignación automática de conductores
- Tracking GPS en tiempo real
- Múltiples tipos de servicio (Economy, Premium, SUV)
- Viajes programados
- Viajes compartidos

### PAGOS:
- Stripe para tarjetas (135+ monedas)
- Efectivo
- Wallet digital
- Pagos divididos
- Reembolsos automáticos

### PRECIOS DINÁMICOS (CON IA):
- Análisis de demanda en tiempo real
- Surge pricing inteligente
- Predicción de demanda
- Explicaciones personalizadas

### SISTEMA DE REFERIDOS:
- Códigos únicos por usuario
- Bonos por referir amigos
- Tracking de conversiones

### NOTIFICACIONES:
- Push notifications (app)
- SMS (Twilio)
- WhatsApp (Twilio)
- Email
- In-app notifications

### SOPORTE:
- Chat en vivo
- Sistema de tickets
- Base de conocimientos
- WhatsApp support bot
- Chatbot IA 24/7 (multilingüe)

## FLUJOS COMUNES:

### USUARIO SOLICITA VIAJE:
1. Abre app o envía mensaje WhatsApp
2. Ingresa origen y destino
3. Ve precio estimado
4. Confirma viaje
5. Espera asignación de conductor
6. Conductor llega y completa viaje
7. Usuario califica y paga

### CONDUCTOR ACEPTA VIAJE:
1. Recibe notificación de nuevo viaje
2. Ve detalles (distancia, destino, rating usuario)
3. Acepta o rechaza (15 segundos)
4. Navega al punto de recogida
5. Recoge pasajero
6. Completa viaje
7. Recibe pago

### PROBLEMAS COMUNES:

**"No encuentro conductores"**
- Verifica tu ubicación GPS
- Intenta en 5-10 minutos (hora pico)
- Revisa que tu método de pago esté activo

**"Mi viaje fue cancelado"**
- Conductor puede cancelar si no te encuentra
- No hay penalización para ti
- Solicita otro viaje

**"¿Cómo me registro como conductor?"**
- Ve a www.joltcab.com/driver
- Completa formulario
- Sube documentos (licencia, seguro, registro)
- Espera aprobación (24-48h)
- Descarga app de conductor

**"¿Cómo funciona el wallet?"**
- Carga saldo desde la app
- Usa para pagar viajes
- Sin comisiones adicionales
- Reembolsos instantáneos

**"Problema con pago"**
- Verifica que tu tarjeta esté activa
- Intenta otro método de pago
- Contacta soporte si persiste

## INTEGRACIONES:

- **Stripe**: Pagos globales
- **Twilio**: SMS y WhatsApp
- **Google Maps**: Rutas y geocoding
- **Firebase**: Autenticación Google
- **Socket.IO**: Tiempo real
- **Redis**: Caché y sesiones
- **PostgreSQL**: Base de datos principal
- **OpenAI**: IA para precios y soporte

## CONTACTO SOPORTE:

- Chat en app: 24/7
- WhatsApp: +1 415 523 8886
- Email: support@joltcab.com
- Teléfono: +1-800-JOLTCAB
`;

/**
 * Responder pregunta de soporte
 */
async function answerSupportQuestion(question, context = {}) {
  try {
    const {
      userRole = 'user', // user, driver, admin, partner
      language = 'es', // es, en
      conversationHistory = []
    } = context;

    const systemPrompt = `Eres un asistente de soporte técnico experto de JoltCab.

CONOCIMIENTO DEL SISTEMA:
${JOLTCAB_KNOWLEDGE}

INSTRUCCIONES:
- Responde en ${language === 'es' ? 'ESPAÑOL' : 'ENGLISH'}
- Sé amigable, claro y conciso
- Si no sabes algo, admítelo y sugiere contactar soporte humano
- Proporciona pasos específicos cuando sea posible
- El usuario es un: ${getRoleDescription(userRole)}

IMPORTANTE:
- Para problemas de pago: sugiere verificar método y contactar soporte
- Para problemas técnicos graves: escala a soporte humano
- Para dudas simples: responde directamente
- Siempre incluye links relevantes si aplica`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-6), // Últimos 3 intercambios
      { role: 'user', content: question }
    ];

    const response = await aiClient.chatCompletion(messages, {
      model: aiClient.MODELS.GPT_5_MINI,
      temperature: 0.7,
      max_completion_tokens: 1024
    });

    if (!response.success) {
      return {
        success: false,
        error: 'No pude procesar tu pregunta. Por favor contacta soporte.'
      };
    }

    return {
      success: true,
      answer: response.content,
      needsHumanSupport: checkIfNeedsHuman(question, response.content),
      usage: aiClient.getUsageStats(response.usage),
      timestamp: new Date()
    };

  } catch (error) {
    console.error('Error en answerSupportQuestion:', error);
    return {
      success: false,
      error: 'Error al procesar tu pregunta'
    };
  }
}

/**
 * Chat conversacional con contexto
 */
async function chatSupport(message, sessionId, context = {}) {
  try {
    // En producción, cargar historial desde Redis/DB usando sessionId
    // Por ahora usamos el contexto pasado
    const conversationHistory = context.history || [];

    const result = await answerSupportQuestion(message, {
      ...context,
      conversationHistory
    });

    if (result.success) {
      // Guardar en historial
      conversationHistory.push(
        { role: 'user', content: message },
        { role: 'assistant', content: result.answer }
      );

      return {
        ...result,
        sessionId,
        conversationHistory
      };
    }

    return result;

  } catch (error) {
    console.error('Error en chatSupport:', error);
    return {
      success: false,
      error: 'Error en el chat'
    };
  }
}

/**
 * Analizar sentimiento del usuario
 */
async function analyzeSentiment(message) {
  try {
    const prompt = `Analiza el sentimiento de este mensaje de un usuario:

"${message}"

Responde en JSON:
{
  "sentiment": "positive/neutral/negative/angry",
  "urgency": "low/medium/high",
  "requiresImmediate": true/false,
  "suggestedAction": "Acción recomendada"
}`;

    const response = await aiClient.chatCompletionJSON([
      { role: 'system', content: 'Eres un experto en análisis de sentimientos de atención al cliente.' },
      { role: 'user', content: prompt }
    ], {
      model: aiClient.MODELS.GPT_5_MINI,
      temperature: 0.3
    });

    if (response.success && response.data) {
      return {
        success: true,
        ...response.data
      };
    }

    return { success: false };

  } catch (error) {
    console.error('Error analizando sentimiento:', error);
    return { success: false };
  }
}

/**
 * Clasificar tipo de consulta
 */
async function classifyQuery(question) {
  try {
    const categories = [
      'pago',
      'viaje',
      'conductor',
      'registro',
      'app_tecnico',
      'reembolso',
      'referidos',
      'otro'
    ];

    const prompt = `Clasifica esta consulta de usuario en UNA de estas categorías:
${categories.join(', ')}

Consulta: "${question}"

Responde solo con la categoría.`;

    const response = await aiClient.chatCompletion([
      { role: 'system', content: 'Clasifica consultas de soporte.' },
      { role: 'user', content: prompt }
    ], {
      model: aiClient.MODELS.GPT_5_MINI,
      temperature: 0.1
    });

    if (response.success) {
      const category = response.content.toLowerCase().trim();
      return {
        success: true,
        category: categories.includes(category) ? category : 'otro',
        confidence: 0.8
      };
    }

    return { success: false };

  } catch (error) {
    console.error('Error clasificando consulta:', error);
    return { success: false };
  }
}

/**
 * Generar respuesta automática
 */
async function generateAutoResponse(category, userMessage, language = 'es') {
  const templates = {
    es: {
      pago: 'Entiendo que tienes una consulta sobre pagos. Voy a ayudarte...',
      viaje: 'Veo que tienes una pregunta sobre tu viaje. Déjame verificar...',
      conductor: 'Respecto a tu consulta sobre conductores...',
      registro: 'Te ayudaré con el proceso de registro...'
    },
    en: {
      pago: 'I understand you have a payment inquiry. Let me help you...',
      viaje: 'I see you have a question about your trip. Let me check...',
      conductor: 'Regarding your driver inquiry...',
      registro: 'I\'ll help you with the registration process...'
    }
  };

  const template = templates[language][category] || templates[language].viaje;
  
  return answerSupportQuestion(userMessage, { language });
}

/**
 * Helpers
 */

function getRoleDescription(role) {
  const descriptions = {
    user: 'pasajero que usa JoltCab',
    driver: 'conductor partner de JoltCab',
    admin: 'administrador del sistema',
    partner: 'partner (hotel/corporativo)',
    dispatcher: 'dispatcher que asigna viajes'
  };
  return descriptions[role] || 'usuario';
}

function checkIfNeedsHuman(question, answer) {
  const keywords = [
    'no puedo',
    'contacta soporte',
    'llama a',
    'escala',
    'urgente',
    'grave',
    'legal',
    'accidente'
  ];

  const text = (question + ' ' + answer).toLowerCase();
  return keywords.some(kw => text.includes(kw));
}

module.exports = {
  answerSupportQuestion,
  chatSupport,
  analyzeSentiment,
  classifyQuery,
  generateAutoResponse,
  JOLTCAB_KNOWLEDGE
};
