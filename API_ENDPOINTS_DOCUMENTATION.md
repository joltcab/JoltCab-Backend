# 📡 JoltCab API - Documentación de Endpoints

**Base URL Producción:** `https://joltcab.com`  
**Base URL Desarrollo:** `http://localhost:5000`

---

## 🔐 Autenticación

### 1. Login de Usuario (Pasajero)

#### Endpoint Legacy (RECOMENDADO - EN PRODUCCIÓN)
```
POST /userslogin
```

**Body:**
```json
{
  "email": "user@example.com",           // O puede ser el teléfono
  "password": "123456",
  "device_token": "fcm_token_here",      // Opcional
  "device_type": "ios",                  // ios/android - Opcional
  "login_by": "manual",                  // manual/facebook/google - Opcional
  "app_version": "1.0.0"                 // Opcional
}
```

**Response Exitoso:**
```json
{
  "success": true,
  "message": "Login successfully",
  "user_id": "507f1f77bcf86cd799439011",
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "user@example.com",
  "phone": "1234567890",
  "country_phone_code": "+1",
  "wallet": 0,
  "wallet_currency_code": "USD",
  "picture": "https://...",
  "token": "abc123...",
  "referral_code": "ABC12345",
  "is_document_uploaded": 0,
  "is_approved": 1,
  "country_detail": {
    "is_referral": true
  }
}
```

**Response Error:**
```json
{
  "success": false,
  "error_code": 999,
  "message": "Invalid credentials"
}
```

---

#### Endpoint API Moderna (NUEVO - PUEDE NO ESTAR EN PRODUCCIÓN)
```
POST /api/auth/login
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "123456",
  "type": "user"                         // user/provider/admin
}
```

**Response Exitoso:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "Juan Pérez",
    "phone": "1234567890",
    "type": "user",
    "is_approved": true,
    "is_email_verified": false,
    "profile_image": "https://..."
  }
}
```

---

### 2. Registro de Usuario (Pasajero)

#### Endpoint Legacy (RECOMENDADO - EN PRODUCCIÓN)
```
POST /userregister
```

**Body:**
```json
{
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "user@example.com",
  "phone": "1234567890",
  "country_phone_code": "+1",
  "country": "United States",
  "password": "123456",                  // Opcional si es social login
  "referral_code": "ABC123",             // Opcional
  "social_unique_id": "facebook_id",     // Opcional
  "login_by": "manual",                  // manual/facebook/google
  "device_token": "fcm_token",           // Opcional
  "device_type": "ios",                  // ios/android - Opcional
  "gender": "male"                       // male/female - Opcional
}
```

**Response Exitoso:**
```json
{
  "success": true,
  "message": "Registration successful",
  "user_id": "507f1f77bcf86cd799439011",
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "user@example.com",
  "phone": "1234567890",
  "country_phone_code": "+1",
  "token": "abc123...",
  "referral_code": "XYZ789",
  "wallet": 0,
  "is_document_uploaded": 0,
  "is_approved": 1
}
```

**Response Error:**
```json
{
  "success": false,
  "error_code": 201,
  "message": "Email already registered"
}
```

---

#### Endpoint API Moderna (NUEVO - PUEDE NO ESTAR EN PRODUCCIÓN)
```
POST /api/auth/register
```

**Body:**
```json
{
  "name": "Juan Pérez",
  "email": "user@example.com",
  "password": "123456",
  "phone": "1234567890",
  "type": "user"                         // user/provider
}
```

**Response Exitoso:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "Juan Pérez",
    "phone": "1234567890",
    "type": "user"
  }
}
```

---

### 3. Login de Conductor (Provider/Driver)

```
POST /providerslogin
```

**Body:**
```json
{
  "email": "driver@example.com",
  "password": "123456",
  "device_token": "fcm_token",
  "device_type": "android",
  "login_by": "manual"
}
```

**Response:** Similar a user login

---

### 4. Registro de Conductor

```
POST /providerregister
```

**Body:**
```json
{
  "first_name": "Carlos",
  "last_name": "Driver",
  "email": "driver@example.com",
  "phone": "9876543210",
  "country_phone_code": "+1",
  "country": "United States",
  "password": "123456",
  "vehicle_type": "sedan",
  "license_number": "ABC123"
}
```

---

### 5. Verificar Usuario Registrado

```
POST /check_user_registered
```

**Body:**
```json
{
  "phone": "1234567890",
  "country_phone_code": "+1"
}
```

**Response:**
```json
{
  "success": true,
  "is_user_exist": true,
  "is_approved": 1
}
```

---

### 6. Obtener OTP

```
POST /get_otp
```

**Body:**
```json
{
  "phone": "1234567890",
  "country_phone_code": "+1"
}
```

**Response:**
```json
{
  "success": true,
  "otpForSMS": "123456"
}
```

---

### 7. Actualizar Contraseña

```
POST /update_password
```

**Body:**
```json
{
  "phone": "1234567890",
  "country_phone_code": "+1",
  "password": "new_password_123"
}
```

---

### 8. Logout

```
POST /logout
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "type": "user"                         // user/provider
}
```

---

## 👤 Usuario

### 9. Obtener Detalle de Usuario

```
POST /getuserdetail
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "token": "abc123..."
}
```

---

### 10. Actualizar Usuario

```
POST /userupdate
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "newemail@example.com",
  "phone": "1234567890",
  "country_phone_code": "+1",
  "bio": "Mi biografía",
  "address": "123 Main St",
  "city": "New York",
  "zipcode": "10001",
  "gender": "male"
}
```

---

## 🚗 Viajes

### 11. Solicitar Viaje

```
POST /request_trip
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "pickup_location": [40.7128, -74.0060],
  "destination_location": [40.7589, -73.9851],
  "pickup_address": "123 Main St, New York",
  "destination_address": "Times Square, New York",
  "city_id": "city_id_here",
  "vehicle_type": "sedan",
  "payment_mode": "cash"                 // cash/card/wallet
}
```

---

## 💳 Pagos

### 12. Agregar Tarjeta

```
POST /add_card
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "card_number": "4242424242424242",
  "exp_month": "12",
  "exp_year": "2025",
  "cvv": "123"
}
```

---

### 13. Agregar Fondos a Wallet

```
POST /add_wallet_amount
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "amount": 50.00,
  "payment_method": "card"
}
```

---

## 🎟️ Promociones

### 14. Aplicar Código Promocional

```
POST /apply_promo_code
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "promo_code": "SAVE20"
}
```

---

### 15. Aplicar Código de Referido

```
POST /apply_referral_code
```

**Body:**
```json
{
  "user_id": "507f1f77bcf86cd799439011",
  "referral_code": "ABC12345"
}
```

---

## 📍 Ubicación

### 16. Actualizar Ubicación del Conductor

```
POST /provider_location
```

**Body:**
```json
{
  "provider_id": "507f1f77bcf86cd799439011",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "bearing": 45.5
}
```

---

## 🔌 WebSocket (Socket.IO)

### Conexión
```javascript
const socket = io('https://joltcab.com');
```

### Eventos Disponibles

#### 1. Actualizar Ubicación
```javascript
socket.emit('update_location', {
  provider_id: '507f1f77bcf86cd799439011',
  trip_id: 'trip_id_here',
  latitude: 40.7128,
  longitude: -74.0060,
  bearing: 45.5
}, (response) => {
  console.log(response);
});
```

#### 2. Notificar Detalle de Viaje
```javascript
socket.emit('trip_detail_notify', {
  trip_id: 'trip_id_here'
});
```

#### 3. Escuchar Actualizaciones de Viaje
```javascript
socket.on("'trip_id_here'", (data) => {
  console.log('Trip updated:', data);
});
```

---

## 🔑 Códigos de Error Comunes

| Código | Descripción |
|--------|-------------|
| 999 | Usuario no registrado |
| 201 | Email ya registrado |
| 202 | Teléfono ya registrado |
| 203 | Token inválido |
| 204 | Usuario no aprobado |
| 205 | Documentos pendientes |

---

## 📝 Notas Importantes

### Para Emergent.sh:

1. **Usar endpoints LEGACY para producción:**
   - Login: `/userslogin`
   - Registro: `/userregister`
   - NO usar `/api/auth/*` (aún no está desplegado en producción)

2. **Estructura de datos:**
   - Login acepta `email` O `phone` en el mismo campo
   - Registro requiere `first_name` y `last_name` separados
   - Todos los endpoints usan `POST`

3. **Autenticación:**
   - El token se devuelve en el campo `token`
   - Guardar `user_id` y `token` para requests posteriores

4. **Headers requeridos:**
   ```javascript
   {
     'Content-Type': 'application/json'
   }
   ```

5. **CORS:**
   - El backend acepta requests desde cualquier origen
   - No se requieren headers especiales de CORS

---

## 🚀 Ejemplo de Implementación para Emergent.sh

```javascript
// Configuración
const API_BASE_URL = 'https://joltcab.com';

// Login
async function login(email, password) {
  const response = await fetch(`${API_BASE_URL}/userslogin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: email,
      password: password,
      device_type: 'web',
      login_by: 'manual'
    })
  });
  
  const data = await response.json();
  
  if (data.success) {
    // Guardar token y user_id
    localStorage.setItem('token', data.token);
    localStorage.setItem('user_id', data.user_id);
    return data;
  } else {
    throw new Error(data.message || 'Login failed');
  }
}

// Registro
async function register(firstName, lastName, email, phone, password) {
  const response = await fetch(`${API_BASE_URL}/userregister`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone: phone,
      country_phone_code: '+1',
      country: 'United States',
      password: password,
      login_by: 'manual'
    })
  });
  
  const data = await response.json();
  
  if (data.success) {
    return data;
  } else {
    throw new Error(data.message || 'Registration failed');
  }
}

// Obtener detalle de usuario
async function getUserDetail(userId, token) {
  const response = await fetch(`${API_BASE_URL}/getuserdetail`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_id: userId,
      token: token
    })
  });
  
  return await response.json();
}
```

---

## ✅ Resumen para Emergent.sh

**Endpoints correctos para usar:**

1. **Login:** `POST https://joltcab.com/userslogin`
   - Body: `{ email, password }`

2. **Registro:** `POST https://joltcab.com/userregister`
   - Body: `{ first_name, last_name, email, phone, country_phone_code, country, password }`

3. **Verificar usuario:** `POST https://joltcab.com/check_user_registered`
   - Body: `{ phone, country_phone_code }`

4. **Socket.IO:** `https://joltcab.com` (mismo dominio)

**NO usar `/api/auth/*` endpoints en producción (aún no están desplegados)**

---

**Última actualización:** 27 de Octubre, 2025  
**Versión del Backend:** 2.0.0
