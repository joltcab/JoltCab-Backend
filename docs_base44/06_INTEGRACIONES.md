# 🔌 INTEGRACIONES EXTERNAS

## 1. 🔥 FIREBASE

### Firebase Admin SDK
**Uso**: Autenticación con Google/Facebook, Push Notifications

**Configuración**: `config/firebase.js`
```javascript
const admin = require('firebase-admin');
const serviceAccount = JSON.parse(
  process.env.FIREBASE_SERVICE_ACCOUNT_BASE64
    ? Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString()
    : fs.readFileSync('./firebase-key.json')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID
});
```

**Funciones**:
- `admin.auth().verifyIdToken(token)` - Verificar Google Sign In
- `admin.messaging().send(message)` - Push notifications

---

## 2. 💳 STRIPE

### Stripe Payments & Connect
**Uso**: Procesamiento de pagos, payouts a conductores

**Configuración**:
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
```

**Funciones Principales**:

#### Customers
```javascript
// Crear customer
const customer = await stripe.customers.create({
  email: user.email,
  metadata: { user_id: user._id }
});

// Agregar tarjeta
const card = await stripe.customers.createSource(customer.id, {
  source: stripe_token
});
```

#### Charges
```javascript
// Cobrar viaje
const charge = await stripe.charges.create({
  amount: total * 100,  // En centavos
  currency: 'usd',
  customer: user.stripe_customer_id,
  source: card.card_id,
  description: `Trip #${trip.unique_id}`,
  metadata: { trip_id: trip._id }
});
```

#### Connect (Payouts a Conductores)
```javascript
// Crear cuenta Connect
const account = await stripe.accounts.create({
  type: 'express',
  country: 'US',
  email: provider.email,
  capabilities: {
    card_payments: { requested: true },
    transfers: { requested: true }
  }
});

// Transfer a conductor
const transfer = await stripe.transfers.create({
  amount: provider_income * 100,
  currency: 'usd',
  destination: provider.account_id,
  metadata: { trip_id: trip._id }
});
```

---

## 3. 📱 TWILIO

### SMS y Voice Calls
**Uso**: OTP, notificaciones SMS, llamadas entre usuario y conductor

**Configuración**:
```javascript
const twilio = require('twilio');
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
```

**Funciones**:

#### SMS
```javascript
// Enviar OTP
await client.messages.create({
  body: `Your OTP is: ${otp}`,
  from: process.env.TWILIO_PHONE_NUMBER,
  to: user.phone
});

// Notificación de viaje
await client.messages.create({
  body: `Your ride is arriving in 2 minutes`,
  from: process.env.TWILIO_PHONE_NUMBER,
  to: user.phone
});
```

#### Voice Calls
```javascript
// Llamada enmascarada (usuario ↔ conductor)
await client.calls.create({
  url: 'https://yourapp.com/twilio_voice_call',
  from: process.env.TWILIO_PHONE_NUMBER,
  to: provider.phone,
  statusCallback: 'https://yourapp.com/call_status'
});
```

#### WhatsApp
```javascript
// Mensaje por WhatsApp
await client.messages.create({
  body: 'Your trip receipt',
  from: 'whatsapp:+14155238886',
  to: `whatsapp:${user.phone}`
});
```

---

## 4. 🗺️ GOOGLE MAPS API

### Distance Matrix, Geocoding, Directions
**Uso**: Cálculo de distancias, tiempos, rutas

**Configuración**:
```javascript
const googlemaps = require('googlemaps');
const gmAPI = new googlemaps(process.env.GOOGLE_MAPS_API_KEY);
```

**Funciones**:

#### Distance Matrix
```javascript
// Calcular distancia y tiempo
gmAPI.distance({
  origins: `${pickup_lat},${pickup_lng}`,
  destinations: `${dropoff_lat},${dropoff_lng}`,
  mode: 'driving',
  units: 'metric'
}, (err, result) => {
  const distance = result.rows[0].elements[0].distance.value / 1000; // km
  const duration = result.rows[0].elements[0].duration.value / 60; // min
});
```

#### Geocoding
```javascript
// Dirección → Coordenadas
gmAPI.geocode({
  address: '1600 Amphitheatre Parkway, Mountain View, CA'
}, (err, result) => {
  const location = result.results[0].geometry.location;
  // { lat: 37.422, lng: -122.084 }
});

// Coordenadas → Dirección
gmAPI.reverseGeocode({
  latlng: '37.422,-122.084'
}, (err, result) => {
  const address = result.results[0].formatted_address;
});
```

#### Directions
```javascript
// Obtener ruta
gmAPI.directions({
  origin: `${pickup_lat},${pickup_lng}`,
  destination: `${dropoff_lat},${dropoff_lng}`,
  mode: 'driving'
}, (err, result) => {
  const polyline = result.routes[0].overview_polyline.points;
  const steps = result.routes[0].legs[0].steps;
});
```

---

## 5. 🤖 OPENAI

### ChatGPT API
**Uso**: Chatbot de soporte, pricing dinámico, análisis

**Configuración**:
```javascript
const { OpenAI } = require('openai');
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
```

**Funciones**:

#### Chat de Soporte
```javascript
const completion = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [
    {
      role: 'system',
      content: 'You are a helpful customer support agent for a ride-sharing app.'
    },
    {
      role: 'user',
      content: user_message
    }
  ]
});

const reply = completion.choices[0].message.content;
```

#### Pricing Dinámico
```javascript
const completion = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [{
    role: 'user',
    content: `Analyze this trip data and suggest optimal pricing:
      Distance: ${distance}km
      Time: ${time}min
      Current demand: ${demand}
      Weather: ${weather}
      Time of day: ${hour}
      Historical data: ${historical_avg}`
  }]
});
```

---

## 6. 📧 NODEMAILER

### Email Service
**Uso**: Emails transaccionales

**Configuración**:
```javascript
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});
```

**Templates de Email**:
- Welcome email
- OTP verification
- Trip receipt
- Password reset
- Document approval/rejection
- Payout notification

**Ejemplo**:
```javascript
await transporter.sendMail({
  from: process.env.EMAIL_FROM,
  to: user.email,
  subject: 'Trip Receipt',
  html: `
    <h1>Trip Receipt</h1>
    <p>Trip ID: ${trip.unique_id}</p>
    <p>Total: $${trip.total}</p>
  `
});
```

---

## 7. ☁️ AWS S3

### File Storage
**Uso**: Almacenamiento de fotos de perfil, documentos

**Configuración**:
```javascript
const AWS = require('aws-sdk');
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});
```

**Upload**:
```javascript
const params = {
  Bucket: process.env.AWS_BUCKET_NAME,
  Key: `documents/${provider_id}/${document_id}.jpg`,
  Body: file_buffer,
  ContentType: 'image/jpeg',
  ACL: 'public-read'
};

const result = await s3.upload(params).promise();
const url = result.Location;
```

---

## 8. 🔴 REDIS

### Caching & Sessions
**Uso**: Cache, Socket.IO adapter, rate limiting

**Configuración**:
```javascript
const redis = require('redis');
const client = redis.createClient({
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT
  }
});

await client.connect();
```

**Uso**:
```javascript
// Cache de settings
await client.set('settings', JSON.stringify(settings), {
  EX: 3600  // 1 hora
});

const cached = await client.get('settings');

// Socket.IO adapter (multi-instancia)
const { createAdapter } = require('@socket.io/redis-adapter');
io.adapter(createAdapter(pubClient, subClient));
```

---

## 9. 📊 ANALYTICS

### Google Analytics (Web)
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
```

### Firebase Analytics (Mobile)
```javascript
// En apps móviles
analytics().logEvent('trip_completed', {
  trip_id: trip._id,
  fare: trip.total,
  distance: trip.total_distance
});
```

---

## 10. 💬 SOCKET.IO

### WebSockets
**Uso**: Tracking en tiempo real, notificaciones instantáneas

**Configuración**: `server.js`
```javascript
const socketIO = require('socket.io');
const io = socketIO(server);

io.on('connection', socket => {
  
  // Actualizar ubicación
  socket.on('update_location', (data) => {
    const trip_id = data.trip_id;
    io.emit(trip_id, {
      location: data.location,
      bearing: data.bearing
    });
  });
  
  // Notificar cambio en viaje
  socket.on('trip_detail_notify', (data) => {
    io.emit(data.trip_id, {
      is_trip_updated: true
    });
  });
});
```

---

## 📋 RESUMEN DE INTEGRACIONES

| Servicio | Propósito | Costo Aprox. |
|----------|-----------|--------------|
| Firebase | Auth + Push | Gratis hasta 10K usuarios |
| Stripe | Pagos | 2.9% + $0.30 por transacción |
| Twilio | SMS + Voice | $0.0075/SMS, $0.013/min |
| Google Maps | Geolocalización | $5/1000 requests |
| OpenAI | IA | $0.03/1K tokens (GPT-4) |
| AWS S3 | Storage | $0.023/GB |
| Redis | Cache | Gratis (self-hosted) |
| Nodemailer | Email | Gratis (SMTP propio) |

---

**Recomendaciones para Base44:**
1. Implementar fallbacks para servicios críticos
2. Monitorear costos de APIs
3. Cachear respuestas de Google Maps
4. Rate limiting en endpoints costosos
5. Usar webhooks en lugar de polling
6. Implementar circuit breakers
7. Logs detallados de integraciones

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
