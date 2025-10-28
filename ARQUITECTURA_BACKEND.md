# 🏗️ ARQUITECTURA BACKEND - JOLTCAB

## 📋 Índice
1. [Visión General](#visión-general)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Fase 1: Models (Datos)](#fase-1-models)
4. [Fase 2: Services (Servicios)](#fase-2-services)
5. [Fase 3: Controllers (Lógica)](#fase-3-controllers)
6. [Fase 4: Routes (Endpoints)](#fase-4-routes)
7. [Fase 5: Middleware](#fase-5-middleware)
8. [Fase 6: Config](#fase-6-config)
9. [Flujo de Datos](#flujo-de-datos)

---

## 🎯 Visión General

**Arquitectura**: MVC (Model-View-Controller)  
**Patrón**: Capas separadas con responsabilidades únicas

```
CLIENT → MIDDLEWARE → ROUTES → CONTROLLERS → SERVICES/MODELS → DATABASE
```

---

## 💻 Stack Tecnológico

- **Node.js**: 20.x
- **Express**: 4.x
- **PostgreSQL** (Neon): 41 tablas
- **MongoDB**: Settings
- **Redis**: Caché
- **Drizzle ORM**: PostgreSQL
- **Mongoose**: MongoDB
- **Socket.IO**: Real-time
- **Firebase**: Auth
- **Stripe**: Pagos
- **OpenAI**: IA

---

## 📊 FASE 1: MODELS

**Ubicación**: `/app/models/` (49 modelos Mongoose)

### Usuarios y Roles (7)
- `user.js` - Usuarios/pasajeros
- `provider.js` - Conductores
- `admin.js` - Administradores
- `dispatcher.js` - Despachadores
- `corporate.js` - Corporativos
- `partner.js` - Partners
- `hotel.js` - Hoteles

### Viajes (4)
- `trip.js` - Viajes principales
- `trip_location.js` - Tracking real-time
- `trip_service.js` - Servicios
- `task.js` - Viajes programados

### Geografía (9)
- `country.js`, `city.js`, `citytype.js`, `cityzone.js`
- `airport.js`, `airporttocity.js`, `citytocity.js`
- `redzone_area.js`, `zonevalue.js`

### Pagos (8)
- `card.js`, `wallet_history.js`, `payment_transaction.js`
- `transfer_history.js`, `bank_detail.js`
- `provider_daily_earning.js`, `provider_weekly_earning.js`
- `partner_weekly_earning.js`

### Documentos (4)
- `documents.js`, `user_document.js`
- `provider_document.js`, `partner_vehicle_document.js`

### Marketing (2)
- `promo_code.js`, `user_promo_used.js`

### Configuración (7)
- `admin_settings.js`, `type.js`, `languages.js`
- `information.js`, `email_detail.js`, `sms_detail.js`, `role.js`

### Soporte (5)
- `support_ticket.js`, `reviews.js`
- `admin_notification.js`, `admin_notification_settings.js`
- `emergency_contact_detail.js`

### Analíticas (2)
- `provider_daily_analytic.js`, `activity_log.js`

---

## ⚙️ FASE 2: SERVICES

**Ubicación**: `/app/services/` (5 servicios)

### IA
- `ai-client.js` - Cliente OpenAI
- `ai-dynamic-pricing.js` - Pricing dinámico
- `ai-driver-matching.js` - Matching conductores
- `ai-support-chatbot.js` - Chatbot multiidioma

### Pagos
- `stripe-service.js` - Integración Stripe

---

## 🎮 FASE 3: CONTROLLERS

**Ubicación**: `/app/controllers/` (28 controladores principales)

### Core
- `admin.js` - Autenticación admin
- `users.js` - Gestión usuarios
- `providers.js` - Gestión conductores
- `trip.js` - Lógica de viajes
- `scheduledtrip.js` - Viajes programados

### Geografía
- `city.js`, `country.js`, `citytype.js`

### Pagos
- `payments.js`, `card.js`, `wallet_history.js`, `bank_detail.js`

### Documentos
- `providerdocument.js`, `userdocument.js`

### IA y Automatización
- `ai.js` - Endpoints IA
- `whatsapp.js` - Bot WhatsApp
- `cron.js` - Tareas programadas

### Comunicación
- `emails.js`, `notification_triggers.js`, `admin_notifications.js`

### Analíticas
- `provider_analytics.js`, `provider_earning.js`

### Utilidades
- `constant.js`, `utils.js`, `console.js`
- `emergency_contact_details.js`, `information.js`
- `referrals-pg.js`

### Controllers por Rol

**Admin** (`/app/admin_controllers/`): 45 controladores  
**User** (`/app/user_controllers/`): 5 controladores  
**Provider** (`/app/provider_controllers/`): 3 controladores  
**Corporate** (`/app/corporate_controllers/`): 2 controladores

---

## 🛣️ FASE 4: ROUTES

**Ubicación**: `/app/routes/` (25 archivos)

### API Principal

**IA**
```
POST /api/ai/dynamic-pricing
POST /api/ai/match-driver
POST /api/ai/support-chat
```

**WhatsApp**
```
POST /whatsapp/webhook
```

**Auth**
```
POST /admin/auth/verify
POST /admin/login
```

**Usuarios**
```
POST /api/users/register
POST /api/users/login
GET  /api/users/profile
```

**Conductores**
```
POST /api/providers/register
PUT  /api/providers/location
```

**Viajes**
```
POST /api/trips/create
POST /api/trips/:id/accept
POST /api/trips/:id/start
POST /api/trips/:id/complete
GET  /api/trips/:id/location
```

**Pagos**
```
POST /api/cards
GET  /api/wallet/balance
POST /api/wallet/add-funds
```

**Soporte**
```
POST /api/support/ticket
GET  /api/support/faq
```

### Routes por Rol

**Admin** (`/app/admin_routes/`): 44 archivos  
**User** (`/app/user_routes/`): 5 archivos  
**Provider** (`/app/provider_routes/`): 3 archivos  
**Corporate** (`/app/corporate_routes/`): 2 archivos

---

## 🛡️ FASE 5: MIDDLEWARE

**Ubicación**: `/app/middleware/` (3 archivos)

### `auth.js`
```javascript
- verifyToken()           // Verificar JWT
- verifyFirebaseToken()   // Verificar Firebase
- checkRole()             // Verificar rol
- requireAuth()           // Requiere autenticación
```

### `validation.js`
```javascript
- validateTrip()          // Validar datos de viaje
- validateUser()          // Validar datos de usuario
- validatePayment()       // Validar pago
- sanitizeInput()         // Sanitizar entrada
```

### `error-handler.js`
```javascript
- handleError()           // Manejar errores
- notFound()              // 404 handler
- serverError()           // 500 handler
```

---

## ⚙️ FASE 6: CONFIG

**Ubicación**: `/config/` (12 archivos)

### `config.js`
Configuración general del entorno

### `mongoose.js`
Conexión a MongoDB

### `express.js`
Configuración de Express:
- Body parser
- CORS
- Helmet
- Rate limiting
- Session
- Compression
- Static files

### `firebase.js`
Firebase Admin SDK

### `stripe.js`
Configuración de Stripe

### `i18next.js`
Internacionalización (español/inglés)

### `env-loader.js`
Carga de variables de entorno

### `/firebase/`
Credenciales de Firebase

### `/env/`
Archivos de entorno por ambiente

---

## 🔄 FLUJO DE DATOS

### Ejemplo: Crear un Viaje

```
1. CLIENT
   POST /api/trips/create
   Body: { pickup, destination, vehicle_type }

2. MIDDLEWARE
   - verifyToken() → Valida JWT
   - validateTrip() → Valida datos

3. ROUTES (trip.js)
   router.post('/create', tripController.createTrip)

4. CONTROLLER (trip.js)
   - Valida ubicaciones
   - Llama a ai-dynamic-pricing.js
   - Llama a ai-driver-matching.js
   - Crea trip en DB

5. SERVICES
   ai-dynamic-pricing.js
   - Calcula precio dinámico
   - Considera demanda, clima, tráfico
   
   ai-driver-matching.js
   - Encuentra conductor óptimo
   - Considera distancia, rating

6. MODELS
   trip.js
   - Guarda viaje en MongoDB
   - Retorna trip_id

7. SOCKET.IO
   - Notifica a conductor
   - Notifica a usuario

8. RESPONSE
   { success: true, trip_id, fare, driver }
```

### Ejemplo: Actualizar Ubicación (Real-time)

```
1. SOCKET.IO EVENT
   socket.emit('update_location', {
     provider_id,
     trip_id,
     lat, lng, bearing
   })

2. SERVER (server.js)
   socket.on('update_location', ...)

3. CONTROLLER (providers.js)
   update_location_socket()
   - Actualiza ubicación en DB
   - Calcula distancia/tiempo

4. MODELS
   trip_location.js
   - Guarda coordenadas

5. SOCKET.IO EMIT
   io.emit(trip_id, {
     location, bearing,
     total_time, total_distance
   })

6. CLIENT
   Recibe actualización en tiempo real
```

---

## 📦 ESTRUCTURA DE ARCHIVOS

```
joltcab-backend/
├── app/
│   ├── models/              (49 archivos)
│   ├── services/            (5 archivos)
│   ├── controllers/         (28 archivos)
│   ├── admin_controllers/   (45 archivos)
│   ├── user_controllers/    (5 archivos)
│   ├── provider_controllers/(3 archivos)
│   ├── corporate_controllers/(2 archivos)
│   ├── routes/              (25 archivos)
│   ├── admin_routes/        (44 archivos)
│   ├── user_routes/         (5 archivos)
│   ├── provider_routes/     (3 archivos)
│   ├── corporate_routes/    (2 archivos)
│   ├── middleware/          (3 archivos)
│   └── helpers/             (1 archivo)
├── config/                  (12 archivos)
├── scripts/                 (18 archivos)
├── server.js                (Punto de entrada)
└── package.json
```

---

## 🔑 CARACTERÍSTICAS CLAVE

### Real-time
- Socket.IO para tracking de viajes
- Actualización de ubicación en tiempo real
- Notificaciones push

### IA
- Pricing dinámico con OpenAI
- Matching inteligente de conductores
- Chatbot multiidioma

### Pagos
- Stripe Payment Intents
- Múltiples métodos de pago
- Wallet system
- Refunds

### Seguridad
- Firebase Authentication
- JWT tokens
- Role-based access control
- 2FA
- Helmet.js
- Rate limiting

### Multiidioma
- i18next
- Español/Inglés
- Contenido dinámico

### Integraciones
- WhatsApp (Twilio)
- Google Maps
- Firebase
- Stripe
- OpenAI
- AWS S3

---

## 📊 MÉTRICAS

- **Total Modelos**: 49
- **Total Services**: 5
- **Total Controllers**: 83
- **Total Routes**: 79
- **Total Middleware**: 3
- **Endpoints API**: ~200+
- **Roles**: 8 (Admin, User, Provider, Dispatcher, Corporate, Partner, Hotel, Super Admin)
- **Idiomas**: 2 (ES, EN)
- **Bases de Datos**: 3 (PostgreSQL, MongoDB, Redis)

---

**Versión**: 2.0.0  
**Última Actualización**: Octubre 2025
