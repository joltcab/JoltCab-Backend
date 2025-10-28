# 📱 Especificaciones para Emergent.sh - JoltCab

## 🎯 Objetivo Principal

**Crear app estilo InDrive con funcionalidades mejoradas**

---

## 🚀 Prioridad 1: Sistema de Negociación (Estilo InDrive)

### Flujo Principal

#### 1. Usuario Solicita Viaje
```
POST https://joltcab.com/trip/negotiable/create

Body:
{
  "user_id": "xxx",
  "pickup_latitude": 40.7128,
  "pickup_longitude": -74.0060,
  "pickup_address": "123 Main St",
  "destination_latitude": 40.7589,
  "destination_longitude": -73.9851,
  "destination_address": "Times Square",
  "city_id": "xxx",
  "vehicle_type": "sedan",
  "user_suggested_price": 15.00,        // Usuario sugiere precio
  "negotiation_timeout": 5               // 5 minutos para recibir ofertas
}

Response:
{
  "success": true,
  "trip_id": "xxx",
  "message": "Esperando ofertas...",
  "expires_at": "2025-10-27T22:35:00Z",
  "nearby_drivers": 8
}
```

#### 2. Conductores Hacen Ofertas
```
POST https://joltcab.com/trip/offer/make

Body:
{
  "trip_id": "xxx",
  "provider_id": "xxx",
  "offered_price": 12.50,               // Conductor ofrece precio
  "message": "Puedo llevarte por $12.50"
}
```

#### 3. Usuario Ve Ofertas en Tiempo Real
```javascript
// Socket.IO
socket.on('trip_offer:trip_id', (offer) => {
  // Mostrar oferta en UI
  {
    "provider_name": "Carlos Driver",
    "provider_rating": 4.8,
    "vehicle_model": "Toyota Corolla",
    "vehicle_plate": "ABC-123",
    "offered_price": 12.50,
    "message": "Puedo llevarte por $12.50"
  }
});
```

#### 4. Usuario Acepta Mejor Oferta
```
POST https://joltcab.com/trip/offer/accept

Body:
{
  "offer_id": "xxx",
  "user_id": "xxx"
}

Response:
{
  "success": true,
  "trip_id": "xxx",
  "provider_id": "xxx",
  "final_price": 12.50,
  "message": "Conductor asignado"
}
```

### UI Requerida

**Pantalla de Negociación:**
```
┌─────────────────────────────┐
│  Tu Precio Sugerido: $15.00 │
│                             │
│  Esperando ofertas...       │
│  ⏱️ 4:32 restantes          │
│                             │
│  📊 Ofertas Recibidas (3)   │
│                             │
│  ┌─────────────────────┐   │
│  │ Carlos Driver       │   │
│  │ ⭐ 4.8 | Toyota     │   │
│  │ 💰 $12.50          │   │
│  │ [Aceptar]          │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ María Conductor     │   │
│  │ ⭐ 4.9 | Honda      │   │
│  │ 💰 $13.00          │   │
│  │ [Aceptar]          │   │
│  └─────────────────────┘   │
└─────────────────────────────┘
```

---

## 🚨 Prioridad 2: Botón SOS / Emergencia

### Implementación

#### Botón en UI
```
┌─────────────────┐
│                 │
│   [🚨 SOS]     │  ← Botón rojo grande
│                 │     Siempre visible
└─────────────────┘
```

#### Activar Emergencia
```
POST https://joltcab.com/emergency/panic

Body:
{
  "user_id": "xxx",
  "trip_id": "xxx",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060
  }
}

Response:
{
  "success": true,
  "message": "Emergencia activada. Contactos notificados.",
  "share_link": "https://joltcab.com/emergency/xxx"
}
```

**Acciones Automáticas:**
- ✅ SMS a contactos de emergencia
- ✅ Push notifications
- ✅ Alerta al admin
- ✅ Link de tracking público

---

## 💬 Prioridad 3: Chat en Tiempo Real

### Implementación

#### UI de Chat
```
┌─────────────────────────────┐
│  Chat con Carlos Driver     │
│                             │
│  Carlos: Ya voy llegando    │
│  10:25 PM              ✓✓  │
│                             │
│  Tú: Perfecto, te espero    │
│  10:26 PM              ✓✓  │
│                             │
│  [Escribir mensaje...]      │
└─────────────────────────────┘
```

#### Enviar Mensaje
```
POST https://joltcab.com/chat/send

Body:
{
  "trip_id": "xxx",
  "sender_id": "xxx",
  "sender_type": "user",
  "message": "Ya voy llegando"
}
```

#### Recibir Mensajes (Socket.IO)
```javascript
socket.on('chat:trip_id', (message) => {
  // Agregar mensaje a UI
  {
    "sender_name": "Carlos Driver",
    "message": "Ya voy llegando",
    "created_at": "2025-10-27T22:25:00Z"
  }
});
```

#### Indicador de Escritura
```javascript
// Cuando usuario escribe
POST https://joltcab.com/chat/typing
{ "trip_id": "xxx", "user_id": "xxx", "is_typing": true }

// Escuchar cuando conductor escribe
socket.on('chat:typing:trip_id', (data) => {
  // Mostrar "Carlos está escribiendo..."
});
```

---

## 🔗 Prioridad 4: Compartir Viaje

### Implementación

#### Generar Link
```
POST https://joltcab.com/trip/share/generate

Body:
{
  "trip_id": "xxx",
  "user_id": "xxx"
}

Response:
{
  "success": true,
  "share_link": "https://joltcab.com/share/trip/xxx?token=abc123",
  "qr_code": "https://api.qrserver.com/v1/create-qr-code/?data=..."
}
```

#### Compartir por WhatsApp
```
POST https://joltcab.com/trip/share/message

Body:
{
  "trip_id": "xxx",
  "user_id": "xxx",
  "contact_phone": "+1234567890",
  "method": "whatsapp"
}

Response:
{
  "success": true,
  "whatsapp_link": "https://wa.me/1234567890?text=..."
}
```

#### UI
```
┌─────────────────────────────┐
│  Compartir Viaje            │
│                             │
│  [📱 WhatsApp]             │
│  [💬 SMS]                  │
│  [🔗 Copiar Link]          │
│  [📷 Mostrar QR]           │
└─────────────────────────────┘
```

---

## 🗺️ Prioridad 5: Navegación (Waze/Google Maps)

### Implementación

#### Obtener Opciones
```
POST https://joltcab.com/navigation/options

Body:
{
  "trip_id": "xxx"
}

Response:
{
  "success": true,
  "navigation_options": {
    "waze": {
      "app": "waze://?ll=40.7589,-73.9851&navigate=yes",
      "web": "https://waze.com/ul?ll=40.7589,-73.9851&navigate=yes"
    },
    "google_maps": {
      "app": "comgooglemaps://?daddr=40.7589,-73.9851",
      "web": "https://www.google.com/maps/dir/?api=1&destination=40.7589,-73.9851"
    }
  }
}
```

#### UI
```
┌─────────────────────────────┐
│  Navegar con:               │
│                             │
│  [🗺️ Waze]                 │
│  [📍 Google Maps]          │
│  [🍎 Apple Maps]           │
└─────────────────────────────┘
```

---

## 📊 Resumen de Endpoints Críticos

### Negociación (InDrive Style)
```
POST /trip/negotiable/create    - Crear viaje negociable
POST /trip/offer/make           - Conductor hace oferta
POST /trip/offer/accept         - Usuario acepta oferta
POST /trip/offers               - Ver todas las ofertas
```

### Emergencia
```
POST /emergency/panic           - Activar SOS
POST /emergency/deactivate      - Desactivar
POST /emergency/status          - Ver estado
GET  /emergency/track/:id       - Tracking público
```

### Chat
```
POST /chat/send                 - Enviar mensaje
POST /chat/history              - Ver historial
POST /chat/typing               - Indicador escritura
POST /chat/unread               - Contador no leídos
```

### Compartir
```
POST /trip/share/generate       - Generar link
POST /trip/share/message        - Compartir por WhatsApp/SMS
GET  /share/trip/:id            - Vista pública
```

### Navegación
```
POST /navigation/options        - Opciones de navegación
POST /navigation/waze           - Abrir Waze
```

---

## 🎨 Diseño UI/UX

### Estilo InDrive pero Mejorado

**Características clave:**
1. ✅ **Negociación visible** - Mostrar ofertas en tiempo real
2. ✅ **Botón SOS prominente** - Siempre accesible
3. ✅ **Chat integrado** - Fácil comunicación
4. ✅ **Compartir simple** - Un tap para WhatsApp
5. ✅ **Navegación flexible** - Elegir app favorita

**Colores sugeridos:**
- Principal: Azul (#2196F3)
- SOS: Rojo (#F44336)
- Éxito: Verde (#4CAF50)
- Advertencia: Naranja (#FF9800)

---

## 🔄 Flujo Completo de Usuario

### 1. Solicitar Viaje
```
Usuario ingresa origen/destino
    ↓
Sugiere precio ($15)
    ↓
Presiona "Buscar Conductores"
    ↓
Espera ofertas (5 min)
```

### 2. Recibir Ofertas
```
Conductor 1: $12.50 ⭐4.8
Conductor 2: $13.00 ⭐4.9
Conductor 3: $14.00 ⭐4.7
    ↓
Usuario elige mejor oferta
    ↓
Conductor asignado
```

### 3. Durante el Viaje
```
[Ver Mapa] [Chat] [SOS] [Compartir]
    ↓
Chat: "Ya voy llegando"
    ↓
Compartir: Enviar link a familia
    ↓
Navegación: Abrir Waze
```

### 4. Finalizar
```
Viaje completado
    ↓
Pagar ($12.50)
    ↓
Calificar conductor
```

---

## 🔌 Socket.IO Events

### Conectar
```javascript
const socket = io('https://joltcab.com');
```

### Eventos Importantes
```javascript
// Nuevas ofertas
socket.on('trip_offer:trip_id', (offer) => {
  showOffer(offer);
});

// Mensajes de chat
socket.on('chat:trip_id', (message) => {
  addMessage(message);
});

// Ubicación del conductor
socket.on('trip_id', (location) => {
  updateMap(location);
});

// Oferta aceptada
socket.on('offer_accepted:trip_id', (data) => {
  showDriverAssigned(data);
});
```

---

## ✅ Checklist de Implementación

### Fase 1: Negociación (1 semana)
- [ ] UI de crear viaje con precio sugerido
- [ ] Pantalla de espera de ofertas
- [ ] Lista de ofertas en tiempo real
- [ ] Botón aceptar oferta
- [ ] Integrar Socket.IO para ofertas

### Fase 2: Seguridad (3 días)
- [ ] Botón SOS en todas las pantallas
- [ ] Modal de confirmación
- [ ] Pantalla de emergencia activada
- [ ] Integrar endpoint de pánico

### Fase 3: Chat (3 días)
- [ ] UI de chat
- [ ] Enviar/recibir mensajes
- [ ] Indicador de escritura
- [ ] Contador de no leídos
- [ ] Push notifications

### Fase 4: Compartir (2 días)
- [ ] Botón compartir viaje
- [ ] Integración WhatsApp
- [ ] Copiar link
- [ ] Mostrar QR code

### Fase 5: Navegación (1 día)
- [ ] Selector de app de navegación
- [ ] Deep links Waze/Google Maps
- [ ] Fallback a web

---

## 📝 Notas Importantes

### Backend
- ✅ **Todos los endpoints están listos y funcionando**
- ✅ **Socket.IO configurado**
- ✅ **Notificaciones push configuradas**
- ✅ **Base de datos preparada**

### Lo que necesitas hacer
- 🎨 **Crear UI/UX** siguiendo el diseño InDrive
- 📱 **Integrar endpoints** del backend
- 🔌 **Conectar Socket.IO** para tiempo real
- 🔔 **Configurar FCM** para notificaciones

### Prioridad de Desarrollo
1. 🥇 **Negociación** (core feature)
2. 🥈 **Chat** (comunicación)
3. 🥉 **SOS** (seguridad)
4. 4️⃣ **Compartir** (tranquilidad)
5. 5️⃣ **Navegación** (conveniencia)

---

## 🚀 Tiempo Estimado

| Fase | Tiempo | Prioridad |
|------|--------|-----------|
| Negociación | 1 semana | 🔴 Crítica |
| Chat | 3 días | 🔴 Crítica |
| SOS | 3 días | 🟡 Alta |
| Compartir | 2 días | 🟢 Media |
| Navegación | 1 día | 🟢 Media |

**Total:** 2-3 semanas para MVP completo

---

## 📞 Soporte

**Backend:** ✅ 100% Listo y funcionando
**Documentación:** Ver `NEW_FEATURES_COMPLETE.md`
**Ejemplos de código:** Incluidos en documentación

---

## 🎯 Resultado Final

**App estilo InDrive con:**
- ✅ Negociación de precio
- ✅ Chat en tiempo real
- ✅ Botón SOS
- ✅ Compartir viaje
- ✅ Navegación flexible

**Mejor que InDrive porque tiene:**
- ✅ Chat IA para soporte
- ✅ Precios dinámicos con IA
- ✅ Sistema de monitoreo
- ✅ Cache para mejor rendimiento

---

**¿Preguntas? El backend responde a TODAS las peticiones de negocio estilo InDrive.** 🚀
