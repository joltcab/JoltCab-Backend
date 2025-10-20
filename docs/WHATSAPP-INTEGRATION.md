# 📱 Integración de WhatsApp con JoltCab

## Descripción General

La integración de WhatsApp permite a los usuarios solicitar taxis directamente desde WhatsApp usando mensajes de texto conversacionales. El sistema utiliza Twilio WhatsApp API para procesar mensajes y crear viajes automáticamente.

## ✨ Características

### 🤖 Bot Conversacional Inteligente
- **Flujo conversacional**: Guía al usuario paso a paso para pedir un taxi
- **Reconocimiento de comandos**: Entiende comandos como "hola", "mis viajes", "ayuda", "cancelar"
- **Gestión de estados**: Mantiene el contexto de la conversación para cada usuario
- **Procesamiento de ubicaciones**: Acepta direcciones, coordenadas o ubicación en tiempo real

### 📍 Gestión de Viajes
- **Solicitud de recogida**: El usuario envía su ubicación de recogida
- **Destino flexible**: Permite definir destino o dejarlo para después
- **Confirmación**: Muestra resumen antes de crear el viaje
- **Seguimiento**: Notifica cuando se asigna conductor
- **Historial**: Consulta de viajes anteriores

### 🔔 Notificaciones
- Conductor asignado
- Estado del viaje
- Viaje completado
- Cancelaciones

## 🚀 Configuración

### 1. Requisitos Previos

- Cuenta de Twilio (gratuita para pruebas)
- WhatsApp Business API habilitado en Twilio
- Servidor accesible públicamente (para webhook)

### 2. Obtener Credenciales de Twilio

1. **Crear cuenta en Twilio**:
   - Ve a https://www.twilio.com/try-twilio
   - Regístrate y verifica tu cuenta

2. **Obtener credenciales**:
   - **Account SID**: En el Dashboard de Twilio
   - **Auth Token**: En el Dashboard de Twilio
   - **WhatsApp Number**: Usa el sandbox para pruebas `whatsapp:+14155238886`

3. **Configurar WhatsApp Sandbox** (para pruebas):
   - Ve a "Messaging > Try it out > Send a WhatsApp message"
   - Envía un mensaje desde tu WhatsApp al número indicado con el código de unión
   - Ejemplo: Envía "join movement-limited" a +1 415 523 8886

### 3. Configurar Variables de Entorno

Agrega las siguientes variables a tu archivo `.env`:

```env
# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=tu_account_sid_aqui
TWILIO_AUTH_TOKEN=tu_auth_token_aqui
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

### 4. Configurar Webhook en Twilio

1. **Exponer tu servidor** (para desarrollo local):
   ```bash
   # Opción 1: Usar ngrok
   ngrok http 5000
   
   # Opción 2: Usar el dominio de Replit (ya está expuesto)
   ```

2. **Configurar webhook en Twilio**:
   - Ve a "Messaging > Try it out > WhatsApp Sandbox Settings"
   - En "WHEN A MESSAGE COMES IN", ingresa:
     ```
     https://tu-dominio.replit.dev/whatsapp/webhook
     ```
   - Método: POST
   - Guarda los cambios

### 5. Verificar Configuración

Haz una petición GET a:
```
https://tu-dominio.replit.dev/whatsapp/status
```

Deberías recibir:
```json
{
  "success": true,
  "configured": true,
  "whatsappNumber": "whatsapp:+14155238886",
  "message": "WhatsApp configurado correctamente"
}
```

## 📱 Uso del Bot

### Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `hola`, `empezar`, `inicio` | Iniciar proceso de pedido de taxi |
| `mis viajes`, `viajes` | Ver últimos 3 viajes |
| `ayuda`, `help` | Ver lista de comandos |
| `cancelar`, `cancel` | Cancelar proceso actual |
| `estado` | Ver estado del viaje actual |
| `SI` | Confirmar pedido |
| `NO` | Rechazar pedido |

### Flujo de Pedido de Taxi

1. **Inicio**:
   ```
   Usuario: hola
   Bot: 🚕 ¡Bienvenido a JoltCab!
        📍 Para comenzar, envíame tu ubicación de recogida
   ```

2. **Ubicación de Recogida**:
   ```
   Usuario: Av. 18 de Julio 1234, Montevideo
   Bot: ✅ Ubicación guardada
        📍 Ahora, ¿a dónde vas?
   ```

3. **Destino**:
   ```
   Usuario: Aeropuerto de Carrasco
   Bot: 📋 Resumen de tu viaje:
        📍 Desde: Av. 18 de Julio 1234
        📍 Hasta: Aeropuerto de Carrasco
        ¿Confirmas el pedido? (SI/NO)
   ```

4. **Confirmación**:
   ```
   Usuario: SI
   Bot: ✅ ¡Viaje solicitado con éxito!
        🚕 Buscando conductor cercano...
        📱 Número de viaje: #12345
   ```

5. **Asignación de Conductor**:
   ```
   Bot: 🚗 Conductor asignado
        👨‍✈️ Conductor: Juan Pérez
        🚗 Vehículo: Toyota Corolla
        📱 Teléfono: +598 99 123 456
   ```

### Formatos de Ubicación Aceptados

El bot acepta múltiples formatos:

1. **Dirección completa**:
   ```
   Av. 18 de Julio 1234, Montevideo
   ```

2. **Coordenadas GPS**:
   ```
   -34.9011, -56.1645
   ```

3. **Ubicación de WhatsApp**:
   - Usar botón de ubicación 📍 en WhatsApp

## 🔧 API Endpoints

### POST /whatsapp/webhook
Webhook para recibir mensajes de WhatsApp.

**Configurado automáticamente por Twilio**

### POST /whatsapp/send-test
Endpoint de prueba para enviar mensajes.

**Request:**
```json
{
  "to": "whatsapp:+598991234567",
  "message": "¡Hola desde JoltCab!"
}
```

**Response:**
```json
{
  "success": true,
  "sid": "SM..."
}
```

### GET /whatsapp/status
Verificar configuración de WhatsApp.

**Response:**
```json
{
  "success": true,
  "configured": true,
  "whatsappNumber": "whatsapp:+14155238886",
  "message": "WhatsApp configurado correctamente"
}
```

## 🏗️ Arquitectura Técnica

### Componentes Principales

1. **Controller** (`app/controllers/whatsapp.js`):
   - Procesamiento de mensajes
   - Gestión de estados de conversación
   - Integración con sistema de trips
   - Envío de notificaciones

2. **Routes** (`app/routes/whatsapp.js`):
   - Webhook para recibir mensajes
   - Endpoints de prueba
   - Estado de configuración

3. **Session Management**:
   - Almacenamiento en memoria (Map)
   - Limpieza automática de sesiones antiguas (30 min)
   - Para producción: usar Redis

### Estados de Conversación

```javascript
const STATES = {
  INITIAL: 'initial',              // Estado inicial
  WAITING_PICKUP: 'waiting_pickup', // Esperando ubicación
  WAITING_DESTINATION: 'waiting_destination', // Esperando destino
  WAITING_CONFIRMATION: 'waiting_confirmation', // Esperando confirmación
  TRIP_REQUESTED: 'trip_requested', // Viaje solicitado
  COMPLETED: 'completed'            // Completado
};
```

### Flujo de Datos

```
WhatsApp → Twilio → Webhook → processMessage() → 
Session Management → Trip Controller → Database → 
TwiML Response → Twilio → WhatsApp
```

## 🔄 Integración con Sistema de Trips

El controlador de WhatsApp se integra con el sistema existente:

```javascript
// Crear viaje desde WhatsApp
tripController.create_trip(user, 0, citytype._id, tripData, (response) => {
  // Manejar respuesta
});
```

### Datos del Viaje

```javascript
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
```

## 🧪 Pruebas

### 1. Prueba Básica

Desde WhatsApp, envía al número del sandbox:
```
hola
```

### 2. Prueba de Flujo Completo

```
1. Usuario: hola
2. Bot: (solicita ubicación)
3. Usuario: Av. 18 de Julio 1234
4. Bot: (solicita destino)
5. Usuario: Aeropuerto
6. Bot: (muestra resumen)
7. Usuario: SI
8. Bot: (confirma viaje creado)
```

### 3. Prueba de Comandos

```
mis viajes
ayuda
cancelar
estado
```

### 4. Prueba desde API

```bash
curl -X POST https://tu-dominio.replit.dev/whatsapp/send-test \
  -H "Content-Type: application/json" \
  -d '{
    "to": "whatsapp:+598991234567",
    "message": "Prueba de envío"
  }'
```

## 📊 Monitoreo y Logs

### Logs del Sistema

El controlador registra todos los mensajes:
```javascript
console.log('📱 WhatsApp recibido:', { from, message });
```

### Logs de Twilio

Ver en Twilio Console:
- "Monitor > Logs > Messaging"
- Muestra todos los mensajes enviados/recibidos
- Errores y códigos de estado

### Errores Comunes

| Error | Causa | Solución |
|-------|-------|----------|
| 11200 - Bad Gateway | Webhook no responde | Verificar que servidor esté corriendo |
| 21211 - Invalid To Number | Número no registrado | Unirse al sandbox primero |
| 63016 - Message Blocked | Mensaje fuera de ventana 24h | Usar plantilla aprobada |

## 🚀 Producción

### 1. Aprobar WhatsApp Business API

- Solicitar acceso a WhatsApp Business API en Twilio
- Completar verificación de Facebook Business
- Configurar número oficial de WhatsApp

### 2. Usar Redis para Sesiones (OBLIGATORIO en Producción)

**⚠️ IMPORTANTE:** El sistema actual usa almacenamiento en memoria (Map) que:
- ✅ Funciona para desarrollo y pruebas
- ❌ Se pierde al reiniciar el servidor
- ❌ No funciona con múltiples instancias
- ❌ No es escalable

**Migración a Redis:**

```javascript
// Configurar Redis
const redis = require('redis');
const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});
await client.connect();

// Guardar sesión (TTL 30 minutos)
await client.setEx(
  `whatsapp:session:${phoneNumber}`, 
  1800, // 30 minutos
  JSON.stringify(session)
);

// Obtener sesión
const sessionData = await client.get(`whatsapp:session:${phoneNumber}`);
const session = sessionData ? JSON.parse(sessionData) : null;

// Actualizar última actividad
if (session) {
  session.lastActivity = new Date();
  await client.setEx(
    `whatsapp:session:${phoneNumber}`,
    1800,
    JSON.stringify(session)
  );
}
```

**Configuración del sistema:**
1. Configurar `USE_REDIS=true` en `.env`
2. Agregar `REDIS_URL` si es remoto
3. El sistema detectará Redis automáticamente

### 3. Rate Limiting

Agregar límite de mensajes por usuario:
```javascript
const rateLimit = require('express-rate-limit');

const whatsappLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 10 // 10 mensajes por minuto
});

app.post('/whatsapp/webhook', whatsappLimiter, whatsappController.webhook);
```

### 4. Plantillas de Mensajes

Para mensajes fuera de la ventana de 24 horas:
```javascript
// Crear plantilla en Twilio Console
// Usar plantilla aprobada
await twilioClient.messages.create({
  from: whatsappNumber,
  to: userNumber,
  contentSid: 'HX...', // ID de plantilla
  contentVariables: JSON.stringify({
    "1": "Juan",
    "2": "12345"
  })
});
```

## 🔐 Seguridad

### ✅ Validación de Webhook (IMPLEMENTADO)

El sistema ya valida automáticamente que las peticiones vengan de Twilio:

```javascript
// En app/controllers/whatsapp.js
exports.webhook = async function (req, res) {
  // Validar firma de Twilio para seguridad
  if (accountSid && authToken) {
    const twilioSignature = req.headers['x-twilio-signature'];
    const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    
    const isValid = twilio.validateRequest(
      authToken,
      twilioSignature,
      url,
      req.body
    );
    
    if (!isValid) {
      return res.status(403).send('Forbidden - Invalid Twilio signature');
    }
  }
  // ... procesar mensaje
};
```

**¿Qué protege esto?**
- ✅ Previene peticiones falsificadas
- ✅ Evita spam y ataques
- ✅ Garantiza que solo Twilio puede enviar mensajes

### ✅ Protección de Endpoints de Prueba (IMPLEMENTADO)

El endpoint `/whatsapp/send-test` está protegido en producción:

```javascript
exports.sendTest = async function (req, res) {
  // Desactivar en producción si no hay autenticación
  if (process.env.NODE_ENV === 'production' && !req.session?.admin) {
    return res.status(403).json({
      success: false,
      error: 'Endpoint solo disponible para administradores autenticados'
    });
  }
  // ... enviar mensaje
};
```

**Recomendación:** En producción, remover completamente este endpoint o configurar autenticación adicional.

### Protección de Datos

- No almacenar mensajes sensibles
- Encriptar datos de sesión
- Cumplir con GDPR/regulaciones locales

## 📈 Mejoras Futuras

### 1. Inteligencia Artificial
- Integrar NLP para entender mejor direcciones
- Reconocimiento de lugares comunes
- Sugerencias personalizadas

### 2. Funcionalidades Adicionales
- Estimación de precio antes de confirmar
- Programar viajes para después
- Compartir ubicación en tiempo real
- Calificación de conductor por WhatsApp

### 3. Multi-idioma
- Detectar idioma del usuario
- Respuestas en español/inglés/portugués

### 4. Análisis y Reportes
- Dashboard de uso de WhatsApp
- Métricas de conversión
- Tiempos de respuesta

## 📞 Soporte

### Recursos de Twilio
- [Documentación WhatsApp API](https://www.twilio.com/docs/whatsapp/api)
- [Guía de inicio rápido](https://www.twilio.com/docs/whatsapp/quickstart/node)
- [Precios](https://www.twilio.com/whatsapp/pricing)

### Contacto
Para problemas o preguntas, contactar al equipo de desarrollo de JoltCab.

---

## 📝 Changelog

### v1.0.0 (Octubre 2025)
- ✅ Implementación inicial de WhatsApp
- ✅ Bot conversacional con estados
- ✅ Integración con sistema de trips
- ✅ Comandos básicos (hola, ayuda, mis viajes)
- ✅ Procesamiento de ubicaciones
- ✅ Confirmación de viajes
- ✅ Notificaciones de estado
