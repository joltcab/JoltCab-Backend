# 🔔 Push Notifications y Chat en Tiempo Real - JoltCab

## 📱 Push Notifications

### Sistema Actual

JoltCab usa **Firebase Cloud Messaging (FCM)** para push notifications en Android e iOS.

---

## 🔧 Configuración de Push Notifications

### 1. Backend (Ya Configurado) ✅

**Archivo:** `app/controllers/utils.js`

```javascript
exports.sendPushNotification = function (app_type, device_type, device_token, messageCode, soundFileName, extraParam) {
  
  // Android: FCM/GCM
  if (device_type == 'android') {
    // Usa Firebase Cloud Messaging
    // Keys configuradas en Settings
  }
  
  // iOS: APNs
  if (device_type == 'ios') {
    // Usa Apple Push Notification service
    // Certificados configurados en Settings
  }
}
```

---

### 2. Tipos de Notificaciones Disponibles

| Evento | Código | Descripción |
|--------|--------|-------------|
| **Nuevo viaje** | `PUSH_CODE_FOR_NEW_TRIP` | Conductor recibe solicitud de viaje |
| **Viaje aceptado** | `PUSH_CODE_FOR_TRIP_ACCEPTED` | Usuario: conductor aceptó |
| **Conductor en camino** | `PUSH_CODE_FOR_DRIVER_ARRIVING` | Usuario: conductor llegando |
| **Viaje iniciado** | `PUSH_CODE_FOR_TRIP_STARTED` | Viaje comenzó |
| **Viaje completado** | `PUSH_CODE_FOR_TRIP_COMPLETED` | Viaje terminado |
| **Viaje cancelado** | `PUSH_CODE_FOR_TRIP_CANCELLED` | Viaje cancelado |
| **No hay conductores** | `PUSH_CODE_FOR_NO_PROVIDER_FOUND` | No se encontraron conductores |
| **Pago recibido** | `PUSH_CODE_FOR_PAYMENT_RECEIVED` | Pago procesado |
| **Login en otro dispositivo** | `PUSH_CODE_FOR_USER_LOGIN_IN_OTHER_DEVICE` | Sesión en otro lugar |

---

### 3. Implementación en Apps (Emergent.sh)

#### A) Registro de Device Token

Cuando el usuario hace login, enviar el token FCM:

```javascript
// Login con device token
const loginResponse = await fetch('https://joltcab.com/userslogin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: email,
    password: password,
    device_type: 'android', // o 'ios' o 'web'
    device_token: fcmToken,  // Token de Firebase Cloud Messaging
    login_by: 'manual'
  })
});
```

#### B) Obtener FCM Token (React Native / Flutter)

**React Native:**
```javascript
import messaging from '@react-native-firebase/messaging';

async function getFCMToken() {
  const token = await messaging().getToken();
  console.log('FCM Token:', token);
  return token;
}

// Escuchar notificaciones
messaging().onMessage(async remoteMessage => {
  console.log('Notification received:', remoteMessage);
  // Mostrar notificación local
});
```

**Flutter:**
```dart
import 'package:firebase_messaging/firebase_messaging.dart';

Future<String> getFCMToken() async {
  FirebaseMessaging messaging = FirebaseMessaging.instance;
  String? token = await messaging.getToken();
  print('FCM Token: $token');
  return token ?? '';
}

// Escuchar notificaciones
FirebaseMessaging.onMessage.listen((RemoteMessage message) {
  print('Notification received: ${message.notification?.title}');
});
```

#### C) Actualizar Device Token

```javascript
// Actualizar token después del login
POST https://joltcab.com/updateuserdevicetoken
{
  "user_id": "user_id_here",
  "device_token": "new_fcm_token",
  "device_type": "android"
}
```

---

## 💬 Chat en Tiempo Real

### Opciones Disponibles

#### **Opción 1: Chat con IA (Ya Implementado)** ✅

**Endpoint:** `POST https://joltcab.com/api/ai/support-chat`

```javascript
// Chat con soporte IA
const chatResponse = await fetch('https://joltcab.com/api/ai/support-chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "¿Cómo cancelo un viaje?",
    language: "es",
    userRole: "user",
    conversationHistory: [
      { role: "user", content: "Hola" },
      { role: "assistant", content: "¡Hola! ¿En qué puedo ayudarte?" }
    ]
  })
});

const data = await chatResponse.json();
// data.response - Respuesta de la IA
// data.sentiment - Análisis de sentimiento
// data.category - Categoría de la consulta
```

**Características:**
- ✅ Respuestas instantáneas con OpenAI
- ✅ Soporte multiidioma
- ✅ Análisis de sentimiento
- ✅ Clasificación automática de consultas
- ✅ Historial de conversación

---

#### **Opción 2: Chat Usuario ↔ Conductor (Socket.IO)**

**Implementación Recomendada:**

```javascript
// Conectar Socket.IO
const socket = io('https://joltcab.com');

// Unirse a sala del viaje
socket.emit('join_trip_chat', {
  trip_id: 'trip_id_here',
  user_id: 'user_id_here',
  user_type: 'user' // o 'driver'
});

// Enviar mensaje
socket.emit('send_chat_message', {
  trip_id: 'trip_id_here',
  sender_id: 'user_id_here',
  sender_type: 'user',
  message: 'Estoy esperando en la esquina',
  timestamp: new Date().toISOString()
});

// Recibir mensajes
socket.on('new_chat_message', (data) => {
  console.log('New message:', data);
  // data.sender_id
  // data.sender_type
  // data.message
  // data.timestamp
});

// Notificación de escritura
socket.emit('typing', {
  trip_id: 'trip_id_here',
  user_id: 'user_id_here'
});

socket.on('user_typing', (data) => {
  console.log(`${data.user_id} is typing...`);
});
```

---

#### **Opción 3: Chat con Firebase Realtime Database**

**Estructura en Firebase:**

```javascript
// Colección: chats
{
  trip_id_here: {
    messages: {
      message_id_1: {
        sender_id: "user_id",
        sender_type: "user",
        message: "Hola, ya voy llegando",
        timestamp: 1698456789000,
        read: false
      },
      message_id_2: {
        sender_id: "driver_id",
        sender_type: "driver",
        message: "Perfecto, te espero",
        timestamp: 1698456790000,
        read: true
      }
    },
    participants: {
      user_id: true,
      driver_id: true
    },
    last_message: "Perfecto, te espero",
    last_message_time: 1698456790000
  }
}
```

**Código Firebase (React Native):**

```javascript
import database from '@react-native-firebase/database';

// Enviar mensaje
async function sendMessage(tripId, senderId, senderType, message) {
  const messageRef = database().ref(`chats/${tripId}/messages`).push();
  
  await messageRef.set({
    sender_id: senderId,
    sender_type: senderType,
    message: message,
    timestamp: database.ServerValue.TIMESTAMP,
    read: false
  });
  
  // Actualizar último mensaje
  await database().ref(`chats/${tripId}`).update({
    last_message: message,
    last_message_time: database.ServerValue.TIMESTAMP
  });
}

// Escuchar mensajes
function listenToMessages(tripId, callback) {
  const messagesRef = database().ref(`chats/${tripId}/messages`);
  
  messagesRef.on('child_added', (snapshot) => {
    const message = snapshot.val();
    callback(message);
  });
}

// Marcar como leído
async function markAsRead(tripId, messageId) {
  await database()
    .ref(`chats/${tripId}/messages/${messageId}`)
    .update({ read: true });
}
```

---

## 🎯 Recomendación para Emergent.sh

### Para Push Notifications:

**Usar FCM (Firebase Cloud Messaging)** ✅

1. **Configurar Firebase en las apps**
2. **Obtener FCM token al iniciar**
3. **Enviar token en login/registro**
4. **Escuchar notificaciones en foreground/background**

**Código de ejemplo:**

```javascript
// 1. Inicializar Firebase
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  projectId: "joltcab-xxxxx",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// 2. Obtener token
async function requestNotificationPermission() {
  const permission = await Notification.requestPermission();
  
  if (permission === 'granted') {
    const token = await getToken(messaging, {
      vapidKey: 'YOUR_VAPID_KEY'
    });
    
    console.log('FCM Token:', token);
    return token;
  }
}

// 3. Escuchar notificaciones
onMessage(messaging, (payload) => {
  console.log('Notification received:', payload);
  
  // Mostrar notificación
  new Notification(payload.notification.title, {
    body: payload.notification.body,
    icon: '/icon.png'
  });
});
```

---

### Para Chat en Tiempo Real:

**Opción Recomendada: Socket.IO + Chat IA** ✅

**Por qué:**
1. **Socket.IO ya está configurado** en el backend
2. **Chat con IA ya funciona** para soporte
3. **Más control** sobre mensajes y eventos
4. **Menos dependencias** (no necesitas Firebase Realtime Database)

**Implementación:**

```javascript
// services/chat.service.js
import io from 'socket.io-client';
import { API_CONFIG } from '../config';

class ChatService {
  constructor() {
    this.socket = null;
    this.currentTripId = null;
  }

  /**
   * Conectar al chat
   */
  connect() {
    if (!this.socket) {
      this.socket = io(API_CONFIG.BASE_URL);
      console.log('Chat connected');
    }
  }

  /**
   * Unirse al chat del viaje
   */
  joinTripChat(tripId, userId, userType) {
    this.currentTripId = tripId;
    this.socket.emit('join_trip_chat', {
      trip_id: tripId,
      user_id: userId,
      user_type: userType
    });
  }

  /**
   * Enviar mensaje
   */
  sendMessage(message) {
    this.socket.emit('send_chat_message', {
      trip_id: this.currentTripId,
      sender_id: localStorage.getItem('user_id'),
      sender_type: 'user',
      message: message,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Escuchar mensajes
   */
  onMessage(callback) {
    this.socket.on('new_chat_message', callback);
  }

  /**
   * Chat con IA para soporte
   */
  async chatWithAI(message, history = []) {
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/ai/support-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message,
        language: 'es',
        userRole: 'user',
        conversationHistory: history
      })
    });

    return await response.json();
  }

  /**
   * Desconectar
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default new ChatService();
```

---

## 📊 Resumen de Implementación

### Push Notifications:

| Componente | Estado | Acción Requerida |
|------------|--------|------------------|
| Backend FCM | ✅ Configurado | Ninguna |
| Endpoints | ✅ Funcionando | Ninguna |
| Apps Firebase | ❌ Pendiente | Configurar Firebase SDK |
| Obtener FCM Token | ❌ Pendiente | Implementar en apps |
| Enviar token en login | ❌ Pendiente | Agregar a request |
| Escuchar notificaciones | ❌ Pendiente | Implementar listeners |

### Chat en Tiempo Real:

| Opción | Estado | Recomendación |
|--------|--------|---------------|
| Chat con IA | ✅ Funcionando | ✅ Usar para soporte |
| Socket.IO | ✅ Configurado | ✅ Usar para chat usuario-conductor |
| Firebase Realtime | ⚠️ Opcional | ⚠️ Solo si necesitas persistencia |

---

## 🚀 Pasos Siguientes para Emergent.sh

### 1. Push Notifications (Prioridad Alta)

```bash
# Instalar dependencias
npm install firebase
npm install @react-native-firebase/app @react-native-firebase/messaging
```

**Necesitas:**
- Firebase Config (apiKey, projectId, etc.)
- VAPID Key para web push
- Configurar en iOS: APNs certificates
- Configurar en Android: google-services.json

### 2. Chat en Tiempo Real (Prioridad Media)

```bash
# Instalar Socket.IO client
npm install socket.io-client
```

**Implementar:**
- Conectar Socket.IO
- Eventos de chat: `join_trip_chat`, `send_chat_message`, `new_chat_message`
- UI de chat
- Integrar chat IA para soporte

---

## 📝 Configuración Firebase Necesaria

Para que emergent.sh pueda implementar push notifications, necesitas proporcionar:

```javascript
{
  // Web/Mobile Config
  apiKey: "AIzaSy...",
  authDomain: "joltcab-xxxxx.firebaseapp.com",
  projectId: "joltcab-xxxxx",
  storageBucket: "joltcab-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
  
  // Web Push (VAPID Key)
  vapidKey: "BNxxx..."
}
```

**¿Tienes estas credenciales para compartir con emergent.sh?**

---

**Resumen:** 
- ✅ Backend listo para push notifications
- ✅ Chat IA funcionando
- ✅ Socket.IO configurado
- ❌ Falta configurar Firebase en las apps
- ❌ Falta implementar listeners de notificaciones
