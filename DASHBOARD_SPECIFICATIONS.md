# 📱 Especificaciones de Dashboards - JoltCab

## 👤 Dashboard de Usuario (Pasajero)

### Pantalla Principal

```
┌─────────────────────────────────────────┐
│  👤 Juan Pérez              ⚙️  🔔     │
│  ⭐ 4.8 | Wallet: $25.00              │
├─────────────────────────────────────────┤
│                                         │
│  📍 ¿A dónde vas?                      │
│  ┌───────────────────────────────────┐ │
│  │ 🔍 Buscar destino...              │ │
│  └───────────────────────────────────┘ │
│                                         │
│  📍 Origen                             │
│  ┌───────────────────────────────────┐ │
│  │ 📍 Mi ubicación actual            │ │
│  └───────────────────────────────────┘ │
│                                         │
│  🚗 Tipo de Vehículo                   │
│  [Sedan] [SUV] [Van] [Premium]        │
│                                         │
│  💰 Método de Solicitud                │
│  ┌───────────────────────────────────┐ │
│  │ 🎯 Precio Fijo (Uber Style)       │ │
│  │ Tarifa estimada: $15.00           │ │
│  │ [Solicitar Ahora]                 │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ 💬 Negociar Precio (InDrive)      │ │
│  │ Tu oferta: $___                   │ │
│  │ [Enviar y Esperar Ofertas]        │ │
│  └───────────────────────────────────┘ │
│                                         │
│  📱 Sin App? Pedir por WhatsApp        │
│  [📲 Abrir WhatsApp]                   │
│                                         │
├─────────────────────────────────────────┤
│  [🏠 Inicio] [📜 Historial] [👤 Perfil]│
└─────────────────────────────────────────┘
```

### Funcionalidades Nuevas

#### 1. **Opción de Negociar Precio**

**Endpoint:**
```
POST https://joltcab.com/trip/negotiable/create
```

**UI:**
```
┌─────────────────────────────────────┐
│  💬 Negociar con Conductores        │
│                                     │
│  Precio sugerido por ti:            │
│  ┌─────────────────────────────┐   │
│  │ $ 12.00                     │   │
│  └─────────────────────────────┘   │
│                                     │
│  Precio estimado: $15.00            │
│  Ahorra hasta: $3.00                │
│                                     │
│  ⏱️ Tiempo de espera: 5 minutos    │
│                                     │
│  [Enviar y Esperar Ofertas]         │
│                                     │
│  ℹ️ Los conductores cercanos verán │
│     tu oferta y podrán responder   │
└─────────────────────────────────────┘
```

#### 2. **Pedir por WhatsApp (Sin App)**

**Endpoint:**
```
POST https://joltcab.com/trip/request/whatsapp
```

**Flujo:**
1. Usuario no tiene app instalada
2. Presiona "Pedir por WhatsApp"
3. Se genera mensaje automático
4. Abre WhatsApp con mensaje pre-llenado
5. Envía a número de JoltCab

**UI:**
```
┌─────────────────────────────────────┐
│  📱 Pedir Viaje por WhatsApp        │
│                                     │
│  ✅ No necesitas instalar la app   │
│  ✅ Rápido y fácil                 │
│  ✅ Recibe confirmación por WA     │
│                                     │
│  Tu viaje:                          │
│  📍 Origen: 123 Main St            │
│  📍 Destino: Times Square          │
│  💰 Precio estimado: $15.00        │
│                                     │
│  [📲 Abrir WhatsApp]               │
│                                     │
│  Se abrirá WhatsApp con el mensaje │
│  listo para enviar                  │
└─────────────────────────────────────┘
```

**Mensaje WhatsApp Pre-llenado:**
```
Hola JoltCab! 🚗

Necesito un viaje:

📍 Origen: 123 Main St, New York
📍 Destino: Times Square, New York
🚗 Tipo: Sedan
💰 Precio sugerido: $15.00

Nombre: Juan Pérez
Teléfono: +1234567890

¿Pueden confirmar?
```

### Pantalla Durante el Viaje

```
┌─────────────────────────────────────────┐
│  🚗 Viaje en Progreso                   │
│                                         │
│  [        MAPA EN TIEMPO REAL        ] │
│  📍 Tu ubicación                        │
│  🚗 Conductor: 2 min                    │
│                                         │
│  👨‍✈️ Carlos Driver                      │
│  ⭐ 4.8 | Toyota Corolla ABC-123       │
│  📞 +1234567890                         │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ [💬 Chat]  [📞 Llamar]  [🚨 SOS]│   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🔗 Compartir Viaje              │   │
│  │ [WhatsApp] [SMS] [Link]         │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🗺️ Navegación                   │   │
│  │ [Waze] [Google Maps]            │   │
│  └─────────────────────────────────┘   │
│                                         │
│  💰 Precio acordado: $12.50             │
│  ⏱️ Tiempo estimado: 15 min            │
│  📏 Distancia: 5.2 km                  │
└─────────────────────────────────────────┘
```

### Pantalla de Negociación (Esperando Ofertas)

```
┌─────────────────────────────────────────┐
│  💬 Esperando Ofertas                   │
│                                         │
│  Tu precio sugerido: $12.00             │
│  ⏱️ Tiempo restante: 4:32              │
│                                         │
│  📊 Ofertas Recibidas (3)               │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 👨‍✈️ Carlos Driver               │   │
│  │ ⭐ 4.8 | Toyota Corolla         │   │
│  │ 💰 $12.50                       │   │
│  │ "Puedo llevarte por $12.50"     │   │
│  │ [✅ Aceptar]                    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 👨‍✈️ María Conductor             │   │
│  │ ⭐ 4.9 | Honda Civic            │   │
│  │ 💰 $13.00                       │   │
│  │ "Salgo en 2 minutos"            │   │
│  │ [✅ Aceptar]                    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 👨‍✈️ Pedro Driver                │   │
│  │ ⭐ 4.7 | Nissan Sentra          │   │
│  │ 💰 $14.00                       │   │
│  │ [✅ Aceptar]                    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  [❌ Cancelar Búsqueda]                │
└─────────────────────────────────────────┘
```

---

## 🚗 Dashboard de Conductor (Driver)

### Pantalla Principal (Online)

```
┌─────────────────────────────────────────┐
│  👨‍✈️ Carlos Driver           ⚙️  🔔     │
│  ⭐ 4.8 | Ganancias hoy: $85.50        │
├─────────────────────────────────────────┤
│                                         │
│  🟢 ONLINE                              │
│  [Cambiar a Offline]                    │
│                                         │
│  [        MAPA EN TIEMPO REAL        ] │
│  📍 Tu ubicación                        │
│  👥 Usuarios cercanos: 12               │
│                                         │
│  📊 Estadísticas de Hoy                 │
│  ┌─────────────────────────────────┐   │
│  │ 🚗 Viajes: 8                    │   │
│  │ 💰 Ganancias: $85.50            │   │
│  │ ⭐ Rating promedio: 4.9         │   │
│  │ ⏱️ Tiempo online: 4h 30m        │   │
│  └─────────────────────────────────┘   │
│                                         │
│  🔔 Solicitudes Disponibles             │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🎯 PRECIO FIJO                  │   │
│  │ 📍 123 Main St → Times Square   │   │
│  │ 💰 $15.00 | 5.2 km              │   │
│  │ ⏱️ 15 min                       │   │
│  │ [✅ Aceptar] [❌ Rechazar]      │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 💬 NEGOCIABLE                   │   │
│  │ 📍 456 Oak St → Central Park    │   │
│  │ 💰 Usuario ofrece: $12.00       │   │
│  │ 📏 4.8 km | ⏱️ 12 min          │   │
│  │                                 │   │
│  │ Tu oferta: $____                │   │
│  │ [💬 Hacer Oferta]               │   │
│  └─────────────────────────────────┘   │
│                                         │
├─────────────────────────────────────────┤
│  [🏠 Inicio] [📜 Historial] [👤 Perfil]│
└─────────────────────────────────────────┘
```

### Pantalla de Hacer Oferta

```
┌─────────────────────────────────────────┐
│  💬 Hacer Oferta                        │
│                                         │
│  Viaje Solicitado:                      │
│  📍 456 Oak St → Central Park           │
│  📏 4.8 km | ⏱️ 12 min                 │
│                                         │
│  💰 Usuario ofrece: $12.00              │
│  💰 Precio sugerido: $15.00             │
│                                         │
│  Tu Oferta:                             │
│  ┌─────────────────────────────────┐   │
│  │ $ 13.50                         │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Mensaje (opcional):                    │
│  ┌─────────────────────────────────┐   │
│  │ Puedo llevarte por $13.50       │   │
│  │ Salgo en 3 minutos              │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ⏱️ Tiempo para ofertar: 4:15          │
│                                         │
│  [✅ Enviar Oferta]                    │
│  [❌ Cancelar]                         │
│                                         │
│  ℹ️ El usuario verá tu oferta y       │
│     podrá aceptarla                     │
└─────────────────────────────────────────┘
```

### Pantalla Durante el Viaje

```
┌─────────────────────────────────────────┐
│  🚗 Viaje en Progreso                   │
│                                         │
│  [        MAPA CON RUTA              ] │
│  📍 Origen: 123 Main St                 │
│  📍 Destino: Times Square               │
│                                         │
│  👤 Juan Pérez                          │
│  ⭐ 4.8 | 📞 +1234567890               │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ [💬 Chat]  [📞 Llamar]          │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🗺️ Navegación                   │   │
│  │ [Waze] [Google Maps]            │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Estado del Viaje:                      │
│  [🎯 Llegué al origen]                 │
│  [🚗 Iniciar viaje]                    │
│  [✅ Completar viaje]                  │
│                                         │
│  💰 Precio acordado: $12.50             │
│  📏 Distancia recorrida: 2.3 km        │
│  ⏱️ Tiempo transcurrido: 8 min         │
└─────────────────────────────────────────┘
```

### Pantalla de Ofertas Enviadas

```
┌─────────────────────────────────────────┐
│  📊 Mis Ofertas Activas                 │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ ⏳ ESPERANDO RESPUESTA           │   │
│  │ 📍 456 Oak St → Central Park     │   │
│  │ 💰 Tu oferta: $13.50             │   │
│  │ 💬 "Salgo en 3 minutos"          │   │
│  │ ⏱️ Expira en: 3:45              │   │
│  │ [❌ Cancelar Oferta]            │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ ✅ ACEPTADA                      │   │
│  │ 📍 789 Pine St → Airport         │   │
│  │ 💰 Precio final: $25.00          │   │
│  │ 👤 María López                   │   │
│  │ [Ver Detalles]                   │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ ❌ RECHAZADA                     │   │
│  │ 📍 321 Elm St → Downtown         │   │
│  │ 💰 Tu oferta: $10.00             │   │
│  │ Usuario eligió otra oferta       │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

---

## 🆕 Nuevos Endpoints para Dashboards

### Usuario

#### Solicitar por WhatsApp
```
POST /trip/request/whatsapp

Body:
{
  "user_name": "Juan Pérez",
  "user_phone": "+1234567890",
  "pickup_address": "123 Main St",
  "destination_address": "Times Square",
  "vehicle_type": "sedan",
  "suggested_price": 15.00
}

Response:
{
  "success": true,
  "whatsapp_link": "https://wa.me/1234567890?text=...",
  "message": "Mensaje pre-llenado listo para enviar"
}
```

#### Crear Viaje Negociable (Ya existe)
```
POST /trip/negotiable/create
```

#### Ver Ofertas en Tiempo Real (Socket.IO)
```javascript
socket.on('trip_offer:trip_id', (offer) => {
  // Nueva oferta recibida
});
```

### Conductor

#### Ver Viajes Disponibles
```
POST /driver/available-trips

Body:
{
  "provider_id": "xxx",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "radius": 5000
}

Response:
{
  "success": true,
  "trips": [
    {
      "trip_id": "xxx",
      "type": "fixed_price",
      "pickup_address": "123 Main St",
      "destination_address": "Times Square",
      "price": 15.00,
      "distance": 5.2,
      "duration": 15
    },
    {
      "trip_id": "yyy",
      "type": "negotiable",
      "pickup_address": "456 Oak St",
      "destination_address": "Central Park",
      "user_suggested_price": 12.00,
      "estimated_price": 15.00,
      "distance": 4.8,
      "duration": 12,
      "expires_at": "2025-10-27T22:45:00Z"
    }
  ]
}
```

#### Hacer Oferta (Ya existe)
```
POST /trip/offer/make
```

#### Ver Mis Ofertas
```
POST /driver/my-offers

Body:
{
  "provider_id": "xxx",
  "status": "pending"  // pending/accepted/rejected
}

Response:
{
  "success": true,
  "offers": [
    {
      "offer_id": "xxx",
      "trip_id": "yyy",
      "offered_price": 13.50,
      "message": "Salgo en 3 minutos",
      "status": "pending",
      "expires_at": "2025-10-27T22:45:00Z",
      "trip_details": {
        "pickup_address": "456 Oak St",
        "destination_address": "Central Park"
      }
    }
  ]
}
```

---

## 📱 Flujos Actualizados

### Flujo 1: Usuario Solicita con Precio Fijo
```
1. Usuario ingresa origen/destino
2. Ve precio estimado: $15.00
3. Presiona "Solicitar Ahora"
4. Sistema busca conductor cercano
5. Conductor acepta
6. Viaje asignado
```

### Flujo 2: Usuario Negocia Precio
```
1. Usuario ingresa origen/destino
2. Ve precio estimado: $15.00
3. Ingresa su oferta: $12.00
4. Presiona "Enviar y Esperar Ofertas"
5. Conductores cercanos reciben notificación
6. Conductores hacen ofertas ($12.50, $13.00, $14.00)
7. Usuario ve ofertas en tiempo real
8. Usuario acepta mejor oferta
9. Conductor asignado
```

### Flujo 3: Usuario Pide por WhatsApp
```
1. Usuario no tiene app
2. Entra a web: joltcab.com
3. Ingresa origen/destino
4. Presiona "Pedir por WhatsApp"
5. Se genera mensaje automático
6. Abre WhatsApp
7. Envía mensaje a JoltCab
8. Operador confirma por WhatsApp
9. Asigna conductor
10. Usuario recibe detalles por WhatsApp
```

### Flujo 4: Conductor Hace Oferta
```
1. Conductor ve viaje negociable
2. Ve precio sugerido por usuario: $12.00
3. Ingresa su oferta: $13.50
4. Agrega mensaje: "Salgo en 3 minutos"
5. Presiona "Enviar Oferta"
6. Usuario recibe notificación
7. Usuario acepta oferta
8. Conductor recibe confirmación
9. Viaje asignado
```

---

## 🎨 Componentes UI Necesarios

### Usuario
1. ✅ Selector de método (Precio Fijo / Negociar)
2. ✅ Input de precio sugerido
3. ✅ Lista de ofertas en tiempo real
4. ✅ Botón "Pedir por WhatsApp"
5. ✅ Pantalla de espera de ofertas
6. ✅ Botones de compartir viaje
7. ✅ Selector de navegación

### Conductor
1. ✅ Lista de viajes disponibles (fijos y negociables)
2. ✅ Formulario de hacer oferta
3. ✅ Lista de mis ofertas activas
4. ✅ Notificaciones de ofertas aceptadas
5. ✅ Estadísticas del día
6. ✅ Toggle Online/Offline

---

## 📊 Métricas en Dashboard

### Usuario
- Viajes realizados
- Dinero ahorrado negociando
- Rating promedio
- Viajes favoritos

### Conductor
- Viajes completados hoy
- Ganancias del día
- Rating promedio
- Tiempo online
- Ofertas aceptadas vs rechazadas
- Tasa de aceptación

---

## ✅ Checklist de Implementación

### Dashboard Usuario
- [ ] Opción de negociar precio
- [ ] Input de precio sugerido
- [ ] Pantalla de ofertas en tiempo real
- [ ] Botón "Pedir por WhatsApp"
- [ ] Generación de mensaje WhatsApp
- [ ] Botones de compartir viaje
- [ ] Selector de navegación

### Dashboard Conductor
- [ ] Lista de viajes fijos y negociables
- [ ] Formulario de hacer oferta
- [ ] Lista de ofertas activas
- [ ] Notificaciones de ofertas aceptadas
- [ ] Estadísticas en tiempo real
- [ ] Toggle Online/Offline mejorado

---

**Todo listo para implementar en las apps!** 🚀
