# 🏗️ ARQUITECTURA GENERAL - JOLTCAB BACKEND

## 📐 Patrón de Diseño

### MVC (Model-View-Controller)
JoltCab sigue el patrón **MVC tradicional** con algunas variaciones:

```
┌─────────────┐
│   Cliente   │ (Web, iOS, Android)
└──────┬──────┘
       │ HTTP/WebSocket
┌──────▼──────────────────────────┐
│         ROUTES (Router)         │
│  - Valida requests              │
│  - Middleware de autenticación  │
└──────┬──────────────────────────┘
       │
┌──────▼──────────────────────────┐
│      CONTROLLERS (Lógica)       │
│  - Procesa requests             │
│  - Llama a modelos              │
│  - Llama a servicios externos   │
│  - Retorna responses            │
└──────┬──────────────────────────┘
       │
┌──────▼──────────────────────────┐
│       MODELS (Mongoose)         │
│  - Esquemas de MongoDB          │
│  - Validaciones                 │
│  - Métodos de instancia         │
│  - Hooks (pre/post)             │
└──────┬──────────────────────────┘
       │
┌──────▼──────────────────────────┐
│      MongoDB Database           │
└─────────────────────────────────┘
```

---

## 📁 Estructura de Directorios

```
joltcab-backend/
│
├── server.js                    # 🚀 PUNTO DE ENTRADA
│   ├── Carga variables de entorno (.env)
│   ├── Inicializa MongoDB
│   ├── Configura Express
│   ├── Carga settings globales
│   ├── Configura Socket.IO
│   └── Inicia servidor HTTP
│
├── config/                      # ⚙️ CONFIGURACIÓN
│   ├── config.js               # Selector de entorno (dev/prod)
│   ├── mongoose.js             # Conexión a MongoDB + carga de modelos
│   ├── express.js              # Configuración de Express + rutas
│   ├── firebase.js             # Firebase Admin SDK
│   └── env/
│       ├── development.js      # Config de desarrollo
│       └── production.js       # Config de producción
│
├── app/                         # 🎯 CÓDIGO PRINCIPAL
│   │
│   ├── models/                  # 📊 MODELOS DE DATOS (49 archivos)
│   │   ├── user.js             # Usuarios (clientes)
│   │   ├── provider.js         # Conductores
│   │   ├── trip.js             # Viajes
│   │   ├── admin.js            # Administradores
│   │   ├── payment_transaction.js
│   │   └── ... (46 más)
│   │
│   ├── controllers/             # 🎮 CONTROLADORES PRINCIPALES (28 archivos)
│   │   ├── users.js            # Lógica de usuarios
│   │   ├── providers.js        # Lógica de conductores
│   │   ├── trip.js             # Lógica de viajes
│   │   ├── payments.js         # Lógica de pagos
│   │   ├── ai.js               # Integración con OpenAI
│   │   ├── whatsapp.js         # Integración con WhatsApp
│   │   └── ... (22 más)
│   │
│   ├── routes/                  # 🛣️ RUTAS API PÚBLICAS (25 archivos)
│   │   ├── users.js            # POST /signup, /login, etc.
│   │   ├── providers.js        # POST /provider_signup, etc.
│   │   ├── trip.js             # POST /create_trip, etc.
│   │   ├── ai.js               # POST /ai/chat, /ai/pricing
│   │   └── ... (21 más)
│   │
│   ├── admin_controllers/       # 👨‍💼 CONTROLADORES DE ADMIN (45 archivos)
│   │   ├── admin.js            # Login, perfil de admin
│   │   ├── dashboard.js        # Estadísticas del dashboard
│   │   ├── provider.js         # Gestión de conductores
│   │   ├── user.js             # Gestión de usuarios
│   │   ├── settings.js         # Configuración global
│   │   └── ... (40 más)
│   │
│   ├── admin_routes/            # 🛣️ RUTAS DE ADMIN PANEL (44 archivos)
│   │   ├── auth.js             # GET /admin, POST /admin_login
│   │   ├── dashboard.js        # GET /admin/dashboard
│   │   ├── provider.js         # GET /admin/providers
│   │   └── ... (41 más)
│   │
│   ├── user_controllers/        # 👤 CONTROLADORES DE USUARIOS (5 archivos)
│   │   ├── user.js             # Landing page, login moderno
│   │   ├── trip.js             # Solicitud de viajes
│   │   ├── payments.js         # Pagos de usuarios
│   │   └── ...
│   │
│   ├── user_routes/             # 🛣️ RUTAS DE USUARIOS (5 archivos)
│   │   ├── user.js             # GET /, /login, /register
│   │   ├── trip.js             # POST /fare-estimate
│   │   └── ...
│   │
│   ├── provider_controllers/    # 🚗 CONTROLADORES DE CONDUCTORES (3 archivos)
│   │   ├── provider.js
│   │   ├── trip.js
│   │   └── payments.js
│   │
│   ├── provider_routes/         # 🛣️ RUTAS DE CONDUCTORES (3 archivos)
│   │
│   ├── corporate_controllers/   # 🏢 CONTROLADORES CORPORATIVOS (2 archivos)
│   │   ├── corporate.js
│   │   └── corporate_payments.js
│   │
│   ├── corporate_routes/        # 🛣️ RUTAS CORPORATIVAS (2 archivos)
│   │
│   ├── middleware/              # 🛡️ MIDDLEWARES (3 archivos)
│   │   ├── auth.js             # Verificación de autenticación
│   │   ├── validation.js       # Validación de datos
│   │   └── rate-limit.js       # Rate limiting
│   │
│   ├── services/                # 🔧 SERVICIOS (5 archivos)
│   │   ├── email.service.js    # Envío de emails
│   │   ├── sms.service.js      # Envío de SMS
│   │   ├── push.service.js     # Notificaciones push
│   │   ├── payment.service.js  # Procesamiento de pagos
│   │   └── maps.service.js     # Google Maps API
│   │
│   ├── helpers/                 # 🛠️ UTILIDADES
│   │
│   └── views/                   # 🎨 VISTAS EJS (330 archivos)
│       ├── admin/              # Panel de administración
│       ├── user/               # Vistas de usuarios
│       ├── provider/           # Vistas de conductores
│       ├── new_design_user/    # Diseño moderno de usuarios
│       └── ...
│
├── public/                      # 📦 ARCHIVOS ESTÁTICOS
│   ├── css/                    # Estilos
│   ├── js/                     # JavaScript del cliente
│   ├── images/                 # Imágenes
│   └── uploads/                # Archivos subidos
│
├── scripts/                     # 📜 SCRIPTS DE UTILIDAD (16 archivos)
│   ├── reset-admin-password.js
│   ├── seed_initial_data.js
│   ├── migrate-mongo-to-postgres.js
│   └── ...
│
├── docs/                        # 📚 DOCUMENTACIÓN
│
├── .env                         # 🔐 VARIABLES DE ENTORNO (NO en git)
├── .env.example                 # 📋 Template de variables
├── package.json                 # 📦 Dependencias
└── README.md                    # 📖 Documentación principal
```

---

## 🔄 Flujo de una Request

### Ejemplo: Usuario solicita un viaje

```
1. Cliente (App móvil)
   ↓ POST /create_trip
   
2. Express Middleware
   ↓ CORS, Body Parser, Session
   
3. Route: app/routes/trip.js
   ↓ app.post('/create_trip', trip.create_trip)
   
4. Controller: app/controllers/trip.js
   ↓ create_trip(req, res)
   ├── Valida datos del request
   ├── Busca conductores disponibles (MongoDB)
   ├── Calcula tarifa (Google Maps API)
   ├── Crea documento en Trip model
   ├── Envía notificación push al conductor
   └── Emite evento Socket.IO
   
5. Model: app/models/trip.js
   ↓ Trip.create({...})
   
6. MongoDB
   ↓ Guarda documento
   
7. Response al Cliente
   ↓ { success: true, trip_id: "..." }
   
8. Socket.IO (Tiempo Real)
   ↓ io.emit('new_trip', {...})
   
9. Conductor recibe notificación
   ↓ App de conductor actualiza en tiempo real
```

---

## 🌐 Tipos de Usuarios

### 1. **Admin** (Administradores)
- **Acceso**: Panel web `/admin`
- **Modelo**: `app/models/admin.js`
- **Rutas**: `app/admin_routes/*.js`
- **Controladores**: `app/admin_controllers/*.js`
- **Funciones**:
  - Dashboard con estadísticas
  - Gestión de usuarios, conductores, viajes
  - Configuración global
  - Reportes y análisis
  - Gestión de pagos
  - Envío masivo de notificaciones

### 2. **User** (Usuarios/Clientes)
- **Acceso**: Web `/`, App móvil
- **Modelo**: `app/models/user.js`
- **Rutas**: `app/user_routes/*.js` + `app/routes/users.js`
- **Controladores**: `app/user_controllers/*.js` + `app/controllers/users.js`
- **Funciones**:
  - Registro y login (email, Google, Apple)
  - Solicitar viajes
  - Ver historial
  - Gestionar métodos de pago
  - Calificar conductores
  - Wallet (monedero)

### 3. **Provider** (Conductores)
- **Acceso**: App móvil, Panel web `/provider`
- **Modelo**: `app/models/provider.js`
- **Rutas**: `app/provider_routes/*.js` + `app/routes/providers.js`
- **Controladores**: `app/provider_controllers/*.js` + `app/controllers/providers.js`
- **Funciones**:
  - Registro y verificación de documentos
  - Aceptar/rechazar viajes
  - Tracking en tiempo real
  - Historial de ganancias
  - Gestión de vehículos
  - Retiros de dinero

### 4. **Corporate** (Empresas)
- **Acceso**: Panel web `/corporate`
- **Modelo**: `app/models/corporate.js`
- **Rutas**: `app/corporate_routes/*.js`
- **Controladores**: `app/corporate_controllers/*.js`
- **Funciones**:
  - Gestión de empleados
  - Viajes corporativos
  - Facturación centralizada
  - Reportes de gastos

### 5. **Dispatcher** (Despachadores)
- **Acceso**: Panel web `/dispatcher`
- **Modelo**: `app/models/dispatcher.js`
- **Funciones**:
  - Asignación manual de viajes
  - Monitoreo en tiempo real
  - Gestión de flota

### 6. **Partner** (Socios/Flotas)
- **Acceso**: Panel web `/partner`
- **Modelo**: `app/models/partner.js`
- **Funciones**:
  - Gestión de múltiples conductores
  - Reportes de ganancias de flota
  - Comisiones

---

## 🔐 Sistema de Autenticación

### Métodos Soportados:
1. **Email + Password** (bcryptjs)
2. **Google Sign In** (Firebase Admin SDK)
3. **Apple Sign In** (JWT + JWKS)
4. **Facebook Login** (Firebase Admin SDK)

### Sesiones:
- **express-session** con almacenamiento en memoria (dev) o Redis (prod)
- **Cookies** HTTP-only para seguridad
- **JWT** para API móvil

---

## 📡 Sistema de Tiempo Real (Socket.IO)

### Eventos Principales:
```javascript
// Cliente conecta
socket.on('connection', (socket) => {
  
  // Actualizar ubicación del conductor
  socket.on('update_location', (data) => {
    // Emite a usuarios en el viaje
    io.emit(trip_id, { location: {...} })
  })
  
  // Notificar cambio en viaje
  socket.on('trip_detail_notify', (data) => {
    io.emit(trip_id, { is_trip_updated: true })
  })
})
```

### Uso:
- **Tracking en vivo** de conductores
- **Notificaciones en tiempo real** de viajes
- **Chat** entre usuario y conductor
- **Actualizaciones de estado** de viajes

---

## 🗄️ Base de Datos

### MongoDB (Actual)
- **Conexión**: `config/mongoose.js`
- **ORM**: Mongoose v6.13
- **49 colecciones** (modelos)
- **Auto-increment** con mongoose-sequence

### PostgreSQL (En Migración)
- **ORM**: Drizzle ORM
- **Scripts**: `scripts/migrate-mongo-to-postgres.js`
- **Estado**: Parcialmente implementado

---

## 🔧 Configuración Global

### Variables de Entorno (.env)
```bash
# Base de datos
MONGODB_URI=mongodb://localhost:27017/joltcab
USE_REDIS=true
REDIS_HOST=localhost
REDIS_PORT=6379

# Firebase
FIREBASE_PROJECT_ID=joltcab-9cdde
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Twilio
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=...

# Google Maps
GOOGLE_MAPS_API_KEY=...

# OpenAI
OPENAI_API_KEY=...

# Sesiones
SESSION_SECRET=...

# Servidor
PORT=3000
NODE_ENV=development
```

### Settings Globales (MongoDB)
- **Colección**: `settings`
- **Modelo**: `app/models/admin_settings.js`
- **Carga**: En `server.js` antes de iniciar el servidor
- **Variable global**: `setting_detail`

---

## 📦 Dependencias Principales

### Core
- **express**: Framework web
- **mongoose**: ODM para MongoDB
- **socket.io**: WebSockets
- **redis**: Caché y sesiones
- **ejs**: Template engine

### Autenticación
- **firebase-admin**: Google/Facebook login
- **jsonwebtoken**: JWT para Apple
- **bcryptjs**: Hash de passwords

### Pagos
- **stripe**: Procesamiento de pagos
- **conekta**: Pagos en México (opcional)

### Comunicación
- **twilio**: SMS
- **nodemailer**: Emails
- **node-gcm**: Push notifications

### Utilidades
- **moment**: Manejo de fechas
- **multer**: Upload de archivos
- **async**: Control de flujo
- **winston**: Logging

---

## 🚀 Inicio del Servidor

### Secuencia de Inicialización:
```javascript
1. Cargar .env (dotenv)
2. Determinar entorno (NODE_ENV)
3. Conectar a MongoDB (mongoose)
4. Cargar todos los modelos
5. Cargar settings globales (setting_detail)
6. Configurar Express (middleware, rutas)
7. Iniciar servidor HTTP
8. Configurar Socket.IO
9. Conectar Redis (si USE_REDIS=true)
10. Escuchar en puerto (default: 3000)
```

### Comandos:
```bash
# Desarrollo
npm run dev

# Producción
npm start

# Con PM2 (cluster)
pm2 start ecosystem.config.js
```

---

## 📊 Métricas del Proyecto

- **Archivos JavaScript**: 200+
- **Líneas de código**: ~50,000+
- **Endpoints API**: 150+
- **Modelos de datos**: 49
- **Vistas EJS**: 330
- **Dependencias npm**: 70+

---

## 🎯 Próximos Pasos para Base44

1. Revisar cada modelo en `02_MODELOS_COMPLETOS.md`
2. Entender las rutas en `03_RUTAS_API.md`
3. Analizar controladores en `04_CONTROLADORES.md`
4. Estudiar flujos en `05_FLUJOS_NEGOCIO.md`
5. Revisar integraciones en `06_INTEGRACIONES.md`

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
