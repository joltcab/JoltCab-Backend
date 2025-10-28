# 🔧 Solución de Problemas - JoltCab User App

## 📋 Problemas Reportados por Emergent.sh

---

## ✅ Problemas Solucionados (Frontend)

### 1. Error "Invalid time value" en ChatBubble ✅
- Validación de timestamps
- Manejo de valores nulos

### 2. Usuario mostrando "Guest" después del login ✅
- Estado de carga implementado
- Persistencia mejorada

### 3. Componentes Fase 3 ✅
- share-trip.tsx
- navigation.tsx
- sos.tsx
- chat.tsx

---

## ⚠️ Problemas Pendientes (Requieren Configuración)

### A. Mapa no se muestra correctamente

#### 🔍 Diagnóstico

**API Keys configuradas:**
- iOS: `AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM`
- Android: `AIzaSyDL8niceH8TH3jfMrV89UXat5NQeUuZQC4`

#### ✅ Solución Paso a Paso

**1. Verificar Google Cloud Console**

Ve a: https://console.cloud.google.com/

```
1. Selecciona tu proyecto JoltCab
2. Ve a "APIs & Services" > "Credentials"
3. Encuentra las API keys mencionadas arriba
4. Verifica que estén habilitadas:
   ✅ Maps SDK for iOS
   ✅ Maps SDK for Android
   ✅ Places API
   ✅ Geocoding API
   ✅ Directions API
```

**2. Configurar Restricciones de API Keys**

**Para iOS Key:**
```
Application restrictions:
- iOS apps
- Bundle ID: com.joltcab.user (o el que uses)
```

**Para Android Key:**
```
Application restrictions:
- Android apps
- Package name: com.joltcab.user
- SHA-1 certificate fingerprint: [Tu SHA-1]
```

**Para obtener SHA-1:**
```bash
# Debug keystore
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

# Release keystore
keytool -list -v -keystore /path/to/your/release.keystore -alias your-key-alias
```

**3. Habilitar APIs en Google Cloud**

```bash
# Ve a "APIs & Services" > "Library"
# Busca y habilita:

1. Maps SDK for iOS
2. Maps SDK for Android
3. Places API
4. Geocoding API
5. Directions API
6. Distance Matrix API
```

**4. Verificar Facturación**

```
1. Ve a "Billing" en Google Cloud Console
2. Asegúrate de tener una cuenta de facturación activa
3. Google Maps requiere facturación habilitada (aunque tiene $200 gratis/mes)
```

**5. Permisos en app.json**

Verifica que tengas:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow JoltCab to use your location to show nearby drivers and track your trip.",
          "locationAlwaysPermission": "Allow JoltCab to use your location to show nearby drivers and track your trip.",
          "locationWhenInUsePermission": "Allow JoltCab to use your location to show nearby drivers and track your trip.",
          "isIosBackgroundLocationEnabled": true,
          "isAndroidBackgroundLocationEnabled": true
        }
      ]
    ],
    "ios": {
      "config": {
        "googleMapsApiKey": "AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM"
      },
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "JoltCab needs your location to show nearby drivers",
        "NSLocationAlwaysAndWhenInUseUsageDescription": "JoltCab needs your location to track your trip",
        "NSLocationAlwaysUsageDescription": "JoltCab needs your location to track your trip"
      }
    },
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "AIzaSyDL8niceH8TH3jfMrV89UXat5NQeUuZQC4"
        }
      },
      "permissions": [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION"
      ]
    }
  }
}
```

**6. Rebuild de la App**

Después de cambiar configuración:

```bash
# Limpiar cache
npx expo start -c

# Rebuild para iOS
eas build --platform ios --profile development

# Rebuild para Android
eas build --platform android --profile development
```

---

### B. Falta Autocompletado de Direcciones

#### ✅ Solución

**1. Instalar Librería**

```bash
yarn add react-native-google-places-autocomplete
```

**2. Implementar en book-ride.tsx**

```typescript
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';

// En tu componente:
<GooglePlacesAutocomplete
  placeholder='Buscar origen...'
  onPress={(data, details = null) => {
    // data.description = dirección completa
    // details.geometry.location = coordenadas
    setPickupAddress(data.description);
    setPickupLocation({
      latitude: details.geometry.location.lat,
      longitude: details.geometry.location.lng
    });
  }}
  query={{
    key: 'AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM', // iOS key
    language: 'es',
    components: 'country:us', // Ajusta según tu país
  }}
  fetchDetails={true}
  enablePoweredByContainer={false}
  styles={{
    textInput: {
      height: 44,
      color: '#5d5d5d',
      fontSize: 16,
    },
    predefinedPlacesDescription: {
      color: '#1faadb',
    },
  }}
/>
```

**3. Ejemplo Completo para book-ride.tsx**

```typescript
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';

export default function BookRide() {
  const [pickupLocation, setPickupLocation] = useState(null);
  const [destinationLocation, setDestinationLocation] = useState(null);

  return (
    <View style={styles.container}>
      {/* Origen */}
      <GooglePlacesAutocomplete
        placeholder='¿Dónde estás?'
        onPress={(data, details = null) => {
          setPickupLocation({
            address: data.description,
            latitude: details.geometry.location.lat,
            longitude: details.geometry.location.lng
          });
        }}
        query={{
          key: 'AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM',
          language: 'es',
        }}
        fetchDetails={true}
        styles={autocompleteStyles}
      />

      {/* Destino */}
      <GooglePlacesAutocomplete
        placeholder='¿A dónde vas?'
        onPress={(data, details = null) => {
          setDestinationLocation({
            address: data.description,
            latitude: details.geometry.location.lat,
            longitude: details.geometry.location.lng
          });
        }}
        query={{
          key: 'AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM',
          language: 'es',
        }}
        fetchDetails={true}
        styles={autocompleteStyles}
      />
    </View>
  );
}

const autocompleteStyles = StyleSheet.create({
  container: {
    flex: 0,
  },
  textInput: {
    height: 44,
    color: '#5d5d5d',
    fontSize: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  listView: {
    backgroundColor: '#fff',
  },
});
```

---

## 🔐 Verificar Autenticación

### Problema: Usuario muestra "Guest"

#### Backend - Verificar Endpoint de Login

**Endpoint:** `POST /login`

**Verificar que retorne:**
```json
{
  "success": true,
  "user_id": "xxx",
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "juan@example.com",
  "phone": "+1234567890",
  "picture": "https://...",
  "token": "xxx",
  "wallet": 25.00
}
```

#### Frontend - Verificar AsyncStorage

```typescript
// En authStore.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

// Después del login exitoso:
const saveUser = async (userData) => {
  try {
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    await AsyncStorage.setItem('token', userData.token);
    console.log('✅ Usuario guardado en AsyncStorage:', userData);
  } catch (error) {
    console.error('❌ Error guardando usuario:', error);
  }
};

// Al cargar la app:
const loadUser = async () => {
  try {
    const userString = await AsyncStorage.getItem('user');
    if (userString) {
      const user = JSON.parse(userString);
      console.log('✅ Usuario cargado:', user);
      return user;
    }
  } catch (error) {
    console.error('❌ Error cargando usuario:', error);
  }
  return null;
};
```

---

## 🧪 Testing Checklist

### Mapa
- [ ] API keys habilitadas en Google Cloud
- [ ] Restricciones configuradas correctamente
- [ ] Facturación activa
- [ ] Permisos de ubicación en app.json
- [ ] App rebuildeada después de cambios
- [ ] Probado en dispositivo físico (no simulador)

### Autocompletado
- [ ] Librería instalada
- [ ] API key configurada
- [ ] Places API habilitada en Google Cloud
- [ ] Componente integrado en book-ride.tsx
- [ ] Probado búsqueda de direcciones

### Autenticación
- [ ] Login retorna datos completos
- [ ] AsyncStorage guarda usuario
- [ ] AsyncStorage carga usuario al iniciar
- [ ] Nombre se muestra después de login
- [ ] Token se incluye en requests

---

## 📞 Endpoints del Backend que Usa la App

### Autenticación
```
POST /login
POST /register
POST /logout
POST /forgot-password
```

### Viajes
```
POST /trip/negotiable/create    - Crear viaje negociable
POST /trip/offer/make           - Conductor hace oferta
POST /trip/offer/accept         - Usuario acepta oferta
POST /trip/offers               - Ver ofertas
POST /user/trip/history         - Historial
```

### Chat
```
POST /chat/send                 - Enviar mensaje
POST /chat/history              - Ver historial
POST /chat/typing               - Indicador escritura
POST /chat/unread               - Mensajes no leídos
```

### Emergencia
```
POST /emergency/panic           - Activar SOS
POST /emergency/deactivate      - Desactivar
POST /emergency/status          - Ver estado
```

### Compartir
```
POST /trip/share/generate       - Generar link
POST /trip/share/message        - Compartir WhatsApp/SMS
```

### Navegación
```
POST /navigation/options        - Opciones de navegación
POST /navigation/waze           - Abrir Waze
```

---

## 🔌 Socket.IO Events

### Conectar
```typescript
import io from 'socket.io-client';

const socket = io('https://joltcab.com', {
  transports: ['websocket'],
  autoConnect: true
});
```

### Eventos Importantes
```typescript
// Nuevas ofertas
socket.on('trip_offer:trip_id', (offer) => {
  console.log('Nueva oferta:', offer);
  // Actualizar UI con oferta
});

// Mensajes de chat
socket.on('chat:trip_id', (message) => {
  console.log('Nuevo mensaje:', message);
  // Agregar mensaje al chat
});

// Ubicación del conductor
socket.on('trip_id', (location) => {
  console.log('Ubicación actualizada:', location);
  // Actualizar mapa
});

// Emergencia
socket.on('emergency_alert', (data) => {
  console.log('Alerta de emergencia:', data);
  // Mostrar alerta
});
```

---

## 🐛 Debugging Tips

### Ver logs en tiempo real

**iOS:**
```bash
npx react-native log-ios
```

**Android:**
```bash
npx react-native log-android
```

### Verificar AsyncStorage
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Ver todo el storage
AsyncStorage.getAllKeys().then(keys => {
  AsyncStorage.multiGet(keys).then(stores => {
    console.log('AsyncStorage:', stores);
  });
});
```

### Verificar conexión con backend
```typescript
fetch('https://joltcab.com/health')
  .then(res => res.json())
  .then(data => console.log('Backend status:', data))
  .catch(err => console.error('Backend error:', err));
```

---

## ✅ Checklist Final

### Configuración Google Maps
- [ ] API keys creadas en Google Cloud
- [ ] Maps SDK for iOS habilitado
- [ ] Maps SDK for Android habilitado
- [ ] Places API habilitado
- [ ] Geocoding API habilitado
- [ ] Directions API habilitado
- [ ] Restricciones configuradas (Bundle ID / Package name)
- [ ] SHA-1 agregado (Android)
- [ ] Facturación habilitada
- [ ] API keys en app.json
- [ ] Permisos de ubicación en app.json
- [ ] App rebuildeada

### Autocompletado
- [ ] react-native-google-places-autocomplete instalado
- [ ] Componente integrado en book-ride.tsx
- [ ] API key configurada
- [ ] Places API habilitada

### Autenticación
- [ ] Login endpoint funcionando
- [ ] AsyncStorage guardando usuario
- [ ] AsyncStorage cargando usuario
- [ ] Nombre mostrándose correctamente

### Socket.IO
- [ ] Cliente conectado a https://joltcab.com
- [ ] Eventos configurados
- [ ] Listeners funcionando

---

## 📞 Soporte

Si después de seguir estos pasos aún hay problemas:

1. Verificar logs del backend en Railway/Clever Cloud
2. Verificar logs de la app móvil
3. Probar endpoints con Postman
4. Verificar que el dispositivo tenga conexión a internet
5. Probar en dispositivo físico (no simulador)

---

**Backend está 100% listo. Todos los endpoints funcionan correctamente.** ✅
