# 🛣️ RUTAS Y ENDPOINTS API - JOLTCAB

## 📍 Estructura de Rutas

JoltCab tiene **4 tipos principales de rutas**:

1. **API Públicas** (`app/routes/*.js`) - Para apps móviles
2. **Rutas de Admin** (`app/admin_routes/*.js`) - Panel de administración
3. **Rutas de Usuario Web** (`app/user_routes/*.js`) - Landing page y web
4. **Rutas de Provider Web** (`app/provider_routes/*.js`) - Panel de conductores

---

## 🔐 AUTENTICACIÓN

### Métodos de Autenticación:
- **Token en body**: `token` (para API móvil)
- **Session cookie**: `express-session` (para web)
- **Firebase token**: Para login social

---

## 📱 1. API PÚBLICAS (Mobile Apps)

### 👤 **USERS API** (`app/routes/users.js`)

#### Registro y Login
```
POST /check_user_registered
Body: { phone, country_phone_code }
Response: { success, is_user_exist }

POST /get_otp
Body: { phone, country_phone_code }
Response: { success, otp }

POST /verification
Body: { phone, otp }
Response: { success, message }

POST /userregister
Body: { 
  first_name, last_name, email, phone, 
  country_phone_code, password, device_type,
  device_token, referral_code (optional)
}
Response: { success, message, user, token }

POST /userslogin
Body: { phone, password, device_type, device_token }
Response: { success, user, token }

POST /forgotpassword
Body: { email }
Response: { success, message }

POST /update_password
Body: { token, old_password, new_password }
Response: { success, message }

POST /logout
Body: { token }
Response: { success }
```

#### Perfil de Usuario
```
POST /getuserdetail
Body: { token }
Response: { success, user }

POST /userupdate
Body: { 
  token, first_name, last_name, email,
  picture (file), gender, bio, address
}
Response: { success, user }

POST /updateuserdevicetoken
Body: { token, device_token, device_type }
Response: { success }
```

#### Wallet
```
POST /add_wallet_amount
Body: { token, amount, payment_method }
Response: { success, wallet_balance }

POST /change_user_wallet_status
Body: { token, is_use_wallet }
Response: { success }
```

#### Direcciones Favoritas
```
POST /set_home_address
Body: { token, home_address, home_location: [lng, lat] }
Response: { success }

POST /get_home_address
Body: { token }
Response: { success, home_address, work_address }
```

#### Conductores Favoritos
```
POST /add_favourite_driver
Body: { token, provider_id }
Response: { success }

POST /get_favourite_driver
Body: { token }
Response: { success, providers: [...] }

POST /remove_favourite_driver
Body: { token, provider_id }
Response: { success }

POST /get_all_driver_list
Body: { token, city_id }
Response: { success, providers: [...] }
```

#### Referidos
```
POST /apply_referral_code
Body: { token, referral_code }
Response: { success, credit_added }

POST /get_user_referal_credit
Body: { token }
Response: { success, referral_credit, total_referrals }
```

#### Estimación de Tarifa
```
POST /getfareestimate
Body: {
  token,
  sourceLocation: [lng, lat],
  destinationLocation: [lng, lat],
  service_type_id,
  is_schedule_trip (optional),
  schedule_time (optional)
}
Response: {
  success,
  estimated_fare,
  distance,
  time,
  surge_multiplier,
  available_providers
}
```

#### Promo Codes
```
POST /apply_promo_code
Body: { token, promo_code, trip_fare }
Response: { success, discount, promo_id }

POST /remove_promo_code
Body: { token }
Response: { success }
```

#### Configuración
```
POST /get_user_setting_detail
Body: { token }
Response: { success, settings: {...} }

GET /get_user_privacy_policy
Response: { success, privacy_policy }

GET /get_user_terms_and_condition
Response: { success, terms }
```

---

### 🚗 **PROVIDERS API** (`app/routes/providers.js`)

#### Registro y Login
```
POST /check_provider_registered
Body: { phone, country_phone_code }
Response: { success, is_provider_exist }

POST /provider_get_otp
Body: { phone, country_phone_code }
Response: { success, otp }

POST /provider_verification
Body: { phone, otp }
Response: { success }

POST /providerregister
Body: {
  first_name, last_name, email, phone,
  country_phone_code, password, city_id,
  service_type, car_model, car_number,
  device_type, device_token
}
Response: { success, provider, token }

POST /providerlogin
Body: { phone, password, device_type, device_token }
Response: { success, provider, token }

POST /provider_forgotpassword
Body: { email }
Response: { success }
```

#### Perfil
```
POST /getproviderdetail
Body: { token }
Response: { success, provider }

POST /providerupdate
Body: {
  token, first_name, last_name, email,
  picture, car_model, car_number, bio
}
Response: { success, provider }

POST /update_provider_device_token
Body: { token, device_token, device_type }
Response: { success }
```

#### Estado y Ubicación
```
POST /provider_is_online
Body: { token, is_active: 1 }
Response: { success }

POST /provider_is_offline
Body: { token, is_active: 0 }
Response: { success }

POST /update_location
Body: {
  token,
  location: [lng, lat],
  bearing,
  speed,
  trip_id (optional)
}
Response: { success, location_updated }
```

#### Documentos
```
POST /upload_provider_document
Body: { token, document_id, document_file, expiry_date }
Response: { success }

POST /get_provider_documents
Body: { token }
Response: { success, documents: [...] }
```

#### Ganancias
```
POST /get_provider_earning
Body: { token, type: 'daily'|'weekly'|'monthly' }
Response: { success, earnings: {...} }

POST /provider_request_withdrawal
Body: { token, amount }
Response: { success }
```

---

### 🚕 **TRIPS API** (`app/routes/trip.js`)

#### Crear Viaje
```
POST /createtrip
Body: {
  token,
  sourceLocation: [lng, lat],
  destinationLocation: [lng, lat],
  source_address,
  destination_address,
  service_type_id,
  payment_id,
  is_schedule_trip (optional),
  schedule_time (optional),
  promo_id (optional)
}
Response: { success, trip_id, trip }

POST /provider_createtrip
Body: { token, user_phone, ... }
Response: { success, trip_id }
```

#### Estados del Viaje
```
POST /usergettripstatus
Body: { token, trip_id }
Response: { success, trip, provider }

POST /providergettripstatus
Body: { token }
Response: { success, trip, user }

POST /gettrips
Body: { token }
Response: { success, trips: [...] }
```

#### Responder a Viaje (Conductor)
```
POST /respondstrip
Body: { token, trip_id, is_accept: 1|0 }
Response: { success }

POST /settripstatus
Body: { 
  token, 
  trip_id, 
  is_provider_status: 0-7
  // 0=pending, 1=accepted, 2=arrived, 
  // 3=started, 4=completed, 5=cancelled
}
Response: { success }

POST /set_provider_estimation
Body: { token, trip_id, estimated_time }
Response: { success }
```

#### Cancelar Viaje
```
POST /canceltrip
Body: { token, trip_id, cancel_reason }
Response: { success, cancellation_fee }

POST /tripcancelbyprovider
Body: { token, trip_id, cancel_reason }
Response: { success }

POST /tripcancelbyadmin
Body: { admin_token, trip_id, cancel_reason }
Response: { success }
```

#### Completar Viaje
```
POST /completetrip
Body: {
  token,
  trip_id,
  total_distance,
  total_time,
  waiting_time,
  toll_amount (optional),
  tip_amount (optional)
}
Response: { success, total_fare, provider_income }
```

#### Pagos
```
POST /pay_payment
Body: {
  token,
  trip_id,
  payment_method: 'card'|'cash'|'wallet',
  card_id (if card),
  use_wallet: true|false
}
Response: { success, payment_status }

POST /pay_pending_payment
Body: { token, trip_id, payment_method }
Response: { success }
```

#### Historial
```
POST /userhistory
Body: { token, page, limit }
Response: { success, trips: [...], total }

POST /providerhistory
Body: { token, page, limit }
Response: { success, trips: [...], total }

POST /usertripdetail
Body: { token, trip_id }
Response: { success, trip, provider }

POST /providertripdetail
Body: { token, trip_id }
Response: { success, trip, user }
```

#### Calificaciones
```
POST /usergiverating
Body: { token, trip_id, rating: 1-5, review }
Response: { success }

POST /providergiverating
Body: { token, trip_id, rating: 1-5, review }
Response: { success }
```

#### Facturas
```
POST /getuserinvoice
Body: { token, trip_id }
Response: { success, invoice: {...} }

POST /getproviderinvoice
Body: { token, trip_id }
Response: { success, invoice: {...} }
```

#### Utilidades
```
POST /getnearbyprovider
Body: { location: [lng, lat], service_type_id }
Response: { success, providers: [...] }

POST /check_destination
Body: { sourceLocation, destinationLocation }
Response: { success, distance, time }

POST /usersetdestination
Body: { token, trip_id, destinationLocation }
Response: { success }
```

---

### 💳 **CARDS API** (`app/routes/card.js`)

```
POST /add_card
Body: { token, stripe_token }
Response: { success, card }

POST /get_cards
Body: { token }
Response: { success, cards: [...] }

POST /delete_card
Body: { token, card_id }
Response: { success }

POST /set_default_card
Body: { token, card_id }
Response: { success }
```

---

### 📅 **SCHEDULED TRIPS** (`app/routes/scheduledtrip.js`)

```
POST /get_scheduled_trips
Body: { token }
Response: { success, trips: [...] }

POST /cancel_scheduled_trip
Body: { token, trip_id }
Response: { success }
```

---

### 💰 **WALLET HISTORY** (`app/routes/wallet_history.js`)

```
POST /get_wallet_history
Body: { token, page, limit }
Response: { success, history: [...], balance }
```

---

## 🌐 2. RUTAS WEB DE USUARIOS (`app/user_routes/*.js`)

### Landing Page y Autenticación
```
GET /
Render: landing page

GET /login
Render: login page

GET /register
Render: register page

GET /login-modern
Render: modern login with social auth

POST /user_social_login
Body: { token, login_type: 'google'|'apple' }
Response: { success, user, redirect }

GET /check_user_session
Response: { authenticated: true|false, user }
```

### Viajes
```
POST /fare-estimate
Body: { pickup, dropoff, service_type }
Response: { success, fare, providers }

POST /create_trip
Body: { ... }
Response: { success, trip_id }
```

### Dashboard
```
GET /user/dashboard
Render: user dashboard

GET /user/trips
Render: trip history

GET /user/profile
Render: user profile
```

---

## 👨‍💼 3. RUTAS DE ADMIN (`app/admin_routes/*.js`)

### Autenticación (`auth.js`)
```
GET /admin
Render: admin login page

POST /admin_login
Body: { email, password }
Response: { success, redirect: '/admin/dashboard' }

POST /admin_social_login
Body: { token, login_type }
Response: { success, admin }

POST /admin/auth/verify
Body: { token }
Response: { success, admin }

GET /admin_logout
Redirect: /admin
```

### Dashboard (`dashboard.js`)
```
GET /admin/dashboard
Render: dashboard with stats
Stats: total_users, total_providers, total_trips,
       revenue, active_trips, pending_approvals
```

### Usuarios (`user.js`)
```
GET /admin/users
Render: user list with pagination

GET /admin/user/:id
Render: user detail

POST /admin/user/approve
Body: { user_id }
Response: { success }

POST /admin/user/block
Body: { user_id }
Response: { success }

POST /admin/user/delete
Body: { user_id }
Response: { success }
```

### Conductores (`provider.js`)
```
GET /admin/providers
Render: provider list

GET /admin/provider/:id
Render: provider detail with documents

POST /admin/provider/approve
Body: { provider_id }
Response: { success }

POST /admin/provider/approve_document
Body: { provider_id, document_id }
Response: { success }

POST /admin/provider/reject_document
Body: { provider_id, document_id, reason }
Response: { success }

POST /admin/provider/block
Body: { provider_id }
Response: { success }
```

### Viajes (`request.js`)
```
GET /admin/trips
Query: ?status=active|completed|cancelled
Render: trip list

GET /admin/trip/:id
Render: trip detail with map

POST /admin/trip/cancel
Body: { trip_id, reason }
Response: { success }
```

### Configuración (`settings.js`)
```
GET /admin/settings
Render: settings page

POST /admin/settings/update
Body: { ... all settings ... }
Response: { success }

POST /admin/settings/update_firebase
Body: { firebase_admins: [...] }
Response: { success }
```

### Tipos de Servicio (`service_type.js`)
```
GET /admin/service-types
Render: service type list

POST /admin/service-type/create
Body: {
  type_name, vehicle_image,
  base_price, price_per_km, price_per_min,
  min_fare, city_id
}
Response: { success }

POST /admin/service-type/update
Body: { service_type_id, ... }
Response: { success }

POST /admin/service-type/delete
Body: { service_type_id }
Response: { success }
```

### Ciudades (`city.js`)
```
GET /admin/cities
Render: city list

POST /admin/city/create
Body: { city_name, country_id, timezone }
Response: { success }

POST /admin/city/update
Body: { city_id, ... }
Response: { success }
```

### Países (`country.js`)
```
GET /admin/countries
Render: country list

POST /admin/country/create
Body: { country_name, country_code, currency }
Response: { success }
```

### Códigos Promocionales (`promo_code.js`)
```
GET /admin/promo-codes
Render: promo code list

POST /admin/promo-code/create
Body: {
  promo_code, promo_type, promo_value,
  start_date, end_date, max_use_per_user
}
Response: { success }
```

### Reportes (`reports-pg.js`)
```
GET /admin/reports/revenue
Query: ?start_date=...&end_date=...
Response: { success, data: {...} }

GET /admin/reports/trips
Response: { success, data: {...} }

GET /admin/reports/providers
Response: { success, data: {...} }
```

### Pagos (`payment_transaction.js`)
```
GET /admin/payments
Render: payment list

GET /admin/pending-payments
Render: pending provider payments

POST /admin/payment/process
Body: { provider_id, amount }
Response: { success }
```

### Notificaciones (`send_mass_notification.js`)
```
GET /admin/notifications
Render: notification form

POST /admin/send-notification
Body: {
  user_type: 'all'|'users'|'providers',
  title, message
}
Response: { success, sent_count }
```

---

## 📊 4. ENDPOINTS ESPECIALES

### WhatsApp Integration (`app/routes/whatsapp.js`)
```
POST /whatsapp/webhook
Body: Twilio WhatsApp webhook
Response: TwiML

POST /whatsapp/send
Body: { to, message }
Response: { success }
```

### AI Integration (`app/routes/ai.js`)
```
POST /ai/chat
Body: { message, context }
Response: { success, reply }

POST /ai/pricing
Body: { trip_data }
Response: { success, suggested_price }

POST /ai/support
Body: { user_id, issue }
Response: { success, solution }
```

### Cron Jobs (`app/routes/cron.js`)
```
GET /cron/process-scheduled-trips
Response: { success, processed_count }

GET /cron/calculate-earnings
Response: { success }

GET /cron/send-reminders
Response: { success }
```

---

## 🔒 MIDDLEWARE DE AUTENTICACIÓN

### Para API Móvil:
```javascript
// Verificar token en body
if (!req.body.token) {
  return res.json({ success: false, message: 'Token required' });
}
```

### Para Admin Panel:
```javascript
// Verificar sesión
if (!req.session.admin_id) {
  return res.redirect('/admin');
}
```

---

## 📈 CÓDIGOS DE RESPUESTA

### Success Responses:
```javascript
{ success: true, message: "...", data: {...} }
```

### Error Responses:
```javascript
{ success: false, message: "Error message", error_code: 1001 }
```

### Error Codes:
- `1001` - Token inválido
- `1002` - Usuario no encontrado
- `1003` - Parámetros faltantes
- `1004` - Error de base de datos
- `1005` - Error de pago
- `1006` - Conductor no disponible

---

**Total de Endpoints**: ~150+  
**Documentación creada**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
