# 🏗️ Decisión de Arquitectura para Emergent.sh

## ✅ Respuesta: OPCIÓN 1 - Solo Backend (Recomendado)

### 🎯 Razones:

1. **Backend ya tiene todos los endpoints de trips** ✅
   - `/createtrip` - Crear viaje
   - `/gettrips` - Obtener viajes
   - `/usergettripstatus` - Estado del viaje
   - `/canceltrip` - Cancelar viaje
   - `/completetrip` - Completar viaje
   - `/userhistory` - Historial de viajes
   - Y 20+ endpoints más para gestión completa de viajes

2. **Socket.IO ya está configurado** ✅
   - Actualizaciones en tiempo real de ubicación
   - Notificaciones de viajes
   - Eventos: `update_location`, `trip_detail_notify`

3. **Más seguro** 🔒
   - Credenciales Firebase solo en backend
   - Control centralizado de permisos
   - Validaciones en un solo lugar

4. **Firebase es solo la base de datos** 💾
   - El backend ya maneja toda la lógica
   - Firebase Firestore es transparente para las apps
   - No necesitas exponer credenciales Firebase

5. **Menos complejidad** 🎨
   - Un solo punto de integración
   - Código más limpio
   - Más fácil de mantener

---

## 📋 Arquitectura Elegida

```
┌─────────────┐
│  App Móvil  │
│  (Flutter)  │
└──────┬──────┘
       │
       │ HTTPS + Socket.IO
       ▼
┌─────────────────────┐
│  Backend JoltCab    │
│  joltcab.com        │
│  (Node.js/Express)  │
└──────┬──────────────┘
       │
       │ Firebase Admin SDK
       ▼
┌─────────────────────┐
│  Firebase Firestore │
│  (Base de datos)    │
└─────────────────────┘
```

---

## 🔌 Endpoints Disponibles para las Apps

### Autenticación
```
POST /userslogin          - Login usuario
POST /userregister        - Registro usuario
POST /providerslogin      - Login conductor
POST /providerregister    - Registro conductor
POST /logout              - Cerrar sesión
```

### Viajes (Trips)
```
POST /createtrip          - Crear viaje
POST /gettrips            - Obtener viajes del conductor
POST /usergettripstatus   - Estado del viaje (usuario)
POST /providergettripstatus - Estado del viaje (conductor)
POST /canceltrip          - Cancelar viaje (usuario)
POST /tripcancelbyprovider - Cancelar viaje (conductor)
POST /settripstatus       - Actualizar estado del viaje
POST /completetrip        - Completar viaje
POST /userhistory         - Historial de viajes (usuario)
POST /providerhistory     - Historial de viajes (conductor)
POST /usertripdetail      - Detalle del viaje (usuario)
POST /providertripdetail  - Detalle del viaje (conductor)
```

### Ubicación
```
POST /provider_location   - Actualizar ubicación del conductor
POST /getnearbyprovider   - Obtener conductores cercanos
```

### Pagos
```
POST /pay_payment         - Pagar viaje
POST /add_card            - Agregar tarjeta
POST /add_wallet_amount   - Agregar fondos a wallet
```

### Rating
```
POST /usergiverating      - Usuario califica conductor
POST /providergiverating  - Conductor califica usuario
```

---

## 🔄 Tiempo Real con Socket.IO

### Conexión
```javascript
const socket = io('https://joltcab.com');
```

### Eventos Disponibles

#### 1. Actualizar Ubicación del Conductor
```javascript
socket.emit('update_location', {
  provider_id: 'provider_id_here',
  trip_id: 'trip_id_here',
  latitude: 40.7128,
  longitude: -74.0060,
  bearing: 45.5
}, (response) => {
  console.log(response);
});
```

#### 2. Escuchar Actualizaciones del Viaje
```javascript
socket.on("'trip_id_here'", (data) => {
  console.log('Trip updated:', data);
  // data.is_trip_updated
  // data.location
  // data.bearing
  // data.total_time
  // data.total_distance
});
```

#### 3. Notificar Cambio en Viaje
```javascript
socket.emit('trip_detail_notify', {
  trip_id: 'trip_id_here'
});
```

---

## 📝 Flujo Completo de un Viaje

### 1. Usuario Solicita Viaje
```javascript
POST https://joltcab.com/createtrip
{
  "user_id": "user_id_here",
  "token": "user_token",
  "pickup_latitude": 40.7128,
  "pickup_longitude": -74.0060,
  "pickup_address": "123 Main St, New York",
  "destination_latitude": 40.7589,
  "destination_longitude": -73.9851,
  "destination_address": "Times Square, New York",
  "city_id": "city_id_here",
  "vehicle_type": "sedan",
  "payment_mode": "cash"
}
```

### 2. Backend Busca Conductores Cercanos
```javascript
POST https://joltcab.com/getnearbyprovider
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "city_id": "city_id_here"
}
```

### 3. Conductor Acepta Viaje
```javascript
POST https://joltcab.com/respondstrip
{
  "provider_id": "provider_id_here",
  "trip_id": "trip_id_here",
  "is_accept": true
}
```

### 4. Conductor Actualiza Ubicación (Tiempo Real)
```javascript
socket.emit('update_location', {
  provider_id: 'provider_id_here',
  trip_id: 'trip_id_here',
  latitude: 40.7150,
  longitude: -74.0070,
  bearing: 90
});
```

### 5. Usuario Recibe Actualizaciones (Tiempo Real)
```javascript
socket.on("'trip_id_here'", (data) => {
  // Actualizar mapa con nueva ubicación del conductor
  updateDriverMarker(data.location, data.bearing);
});
```

### 6. Conductor Completa Viaje
```javascript
POST https://joltcab.com/completetrip
{
  "provider_id": "provider_id_here",
  "trip_id": "trip_id_here",
  "total_time": 15,
  "total_distance": 5.2
}
```

### 7. Usuario Paga
```javascript
POST https://joltcab.com/pay_payment
{
  "user_id": "user_id_here",
  "trip_id": "trip_id_here",
  "payment_mode": "card",
  "card_id": "card_id_here"
}
```

### 8. Usuario Califica
```javascript
POST https://joltcab.com/usergiverating
{
  "user_id": "user_id_here",
  "trip_id": "trip_id_here",
  "rating": 5,
  "review": "Excelente servicio"
}
```

---

## 🎨 Código de Ejemplo para Emergent.sh

### Servicio de Viajes

```javascript
// services/trip.service.js
import { API_CONFIG } from '../config';
import io from 'socket.io-client';

class TripService {
  constructor() {
    this.socket = null;
  }

  /**
   * Conectar Socket.IO
   */
  connectSocket() {
    if (!this.socket) {
      this.socket = io(API_CONFIG.BASE_URL);
      console.log('Socket connected');
    }
    return this.socket;
  }

  /**
   * Crear viaje
   */
  async createTrip(tripData) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/createtrip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: localStorage.getItem('user_id'),
        token: localStorage.getItem('token'),
        pickup_latitude: tripData.pickupLocation.lat,
        pickup_longitude: tripData.pickupLocation.lng,
        pickup_address: tripData.pickupAddress,
        destination_latitude: tripData.destinationLocation.lat,
        destination_longitude: tripData.destinationLocation.lng,
        destination_address: tripData.destinationAddress,
        city_id: tripData.cityId,
        vehicle_type: tripData.vehicleType,
        payment_mode: tripData.paymentMode
      })
    });

    const data = await response.json();
    
    if (data.success) {
      // Escuchar actualizaciones del viaje
      this.listenToTripUpdates(data.trip_id);
    }
    
    return data;
  }

  /**
   * Escuchar actualizaciones del viaje
   */
  listenToTripUpdates(tripId, callback) {
    const socket = this.connectSocket();
    
    socket.on(`'${tripId}'`, (data) => {
      console.log('Trip update received:', data);
      if (callback) callback(data);
    });
  }

  /**
   * Obtener estado del viaje
   */
  async getTripStatus(tripId) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/usergettripstatus`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: localStorage.getItem('user_id'),
        trip_id: tripId,
        token: localStorage.getItem('token')
      })
    });

    return await response.json();
  }

  /**
   * Cancelar viaje
   */
  async cancelTrip(tripId, reason) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/canceltrip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: localStorage.getItem('user_id'),
        trip_id: tripId,
        cancel_reason: reason,
        token: localStorage.getItem('token')
      })
    });

    return await response.json();
  }

  /**
   * Obtener historial de viajes
   */
  async getTripHistory() {
    const response = await fetch(`${API_CONFIG.BASE_URL}/userhistory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: localStorage.getItem('user_id'),
        token: localStorage.getItem('token')
      })
    });

    return await response.json();
  }

  /**
   * Calificar conductor
   */
  async rateDriver(tripId, rating, review) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/usergiverating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: localStorage.getItem('user_id'),
        trip_id: tripId,
        rating: rating,
        review: review,
        token: localStorage.getItem('token')
      })
    });

    return await response.json();
  }

  /**
   * Desconectar socket
   */
  disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default new TripService();
```

---

## ✅ Resumen para Emergent.sh

### Decisión: **OPCIÓN 1 - Solo Backend**

**Por qué:**
1. ✅ Backend ya tiene 20+ endpoints de viajes funcionando
2. ✅ Socket.IO configurado para tiempo real
3. ✅ Más seguro (Firebase solo en backend)
4. ✅ Menos complejidad
5. ✅ Todo centralizado en `https://joltcab.com`

**NO necesitas:**
- ❌ Credenciales Firebase
- ❌ Firebase SDK en las apps
- ❌ Autenticación híbrida

**SÍ necesitas:**
- ✅ Integrar con `https://joltcab.com`
- ✅ Usar Socket.IO para tiempo real
- ✅ Implementar los endpoints de viajes
- ✅ Manejar estados de viajes

**Endpoints principales:**
- Login: `/userslogin`
- Registro: `/userregister`
- Crear viaje: `/createtrip`
- Estado viaje: `/usergettripstatus`
- Historial: `/userhistory`
- Socket.IO: `https://joltcab.com`

---

**¡Todo está listo en el backend! Solo necesitas conectar las apps.** 🚀
