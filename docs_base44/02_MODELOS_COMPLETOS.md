# 📊 MODELOS DE DATOS COMPLETOS - JOLTCAB

## 🗄️ Base de Datos: MongoDB

Total de modelos: **49 colecciones**

---

## 🔑 MODELOS PRINCIPALES

### 1. **User** (Usuarios/Clientes)
**Archivo**: `app/models/user.js`  
**Colección**: `users`

#### Campos Principales:
```javascript
{
  unique_id: Number,              // ID autoincremental
  first_name: String,
  last_name: String,
  email: String,
  phone: String,
  country_phone_code: String,
  password: String,               // Hash bcrypt
  picture: String,                // URL de foto de perfil
  
  // Autenticación
  token: String,                  // Token de sesión
  social_unique_id: String,       // ID de Google/Apple/Facebook
  social_ids: [String],           // Múltiples IDs sociales
  login_by: String,               // 'manual', 'google', 'apple', 'facebook'
  
  // Dispositivo
  device_token: String,           // Token para push notifications
  device_type: String,            // 'ios', 'android', 'web'
  device_timezone: String,
  app_version: String,
  
  // Ubicación
  address: String,
  city: String,
  country: String,
  zipcode: String,
  home_address: String,
  work_address: String,
  home_location: [Number],        // [lng, lat] - índice 2d
  work_location: [Number],        // [lng, lat] - índice 2d
  
  // Wallet y Pagos
  wallet: Number,                 // Saldo en monedero
  wallet_currency_code: String,
  is_use_wallet: Number,          // 0 o 1
  
  // Referidos
  referred_by: ObjectId,          // Usuario que lo refirió
  is_referral: Number,
  referral_code: String,          // Código único para referir
  total_referrals: Number,
  refferal_credit: Number,        // Crédito por referidos
  
  // Estadísticas
  total_request: Number,          // Total de viajes solicitados
  completed_request: Number,
  cancelled_request: Number,
  rate: Number,                   // Calificación promedio
  rate_count: Number,             // Número de calificaciones
  promo_count: Number,            // Veces que usó promos
  
  // Viaje Actual
  current_trip_id: ObjectId,      // Viaje en curso
  
  // Estado
  is_approved: Number,            // 0 = pendiente, 1 = aprobado
  is_document_uploaded: Number,
  
  // Favoritos
  favourite_providers: [ObjectId], // Conductores favoritos
  
  // Corporativo
  corporate_ids: [ObjectId],      // Empresas asociadas
  user_type: Number,              // 1 = normal, 2 = corporativo
  user_type_id: ObjectId,
  
  // Metadata
  gender: String,
  bio: String,
  created_at: Date,
  updated_at: Date
}
```

#### Índices:
- `{country: 1, is_approved: 1}`
- `{phone: 1, is_approved: 1}`
- `{email: 1, is_approved: 1}`
- `{social_unique_id: 1}`
- `{referral_code: 1}`
- `{device_type: 1, unique_id: 1, device_token: 1}`

---

### 2. **Provider** (Conductores)
**Archivo**: `app/models/provider.js`  
**Colección**: `providers`

#### Campos Principales:
```javascript
{
  unique_id: Number,
  first_name: String,
  last_name: String,
  email: String,
  phone: String,
  country_phone_code: String,
  password: String,
  picture: String,
  
  // Autenticación (igual que User)
  token: String,
  social_unique_id: String,
  login_by: String,
  device_token: String,
  device_type: String,
  
  // Vehículo
  service_type: ObjectId,         // Tipo de servicio (sedan, SUV, etc.)
  car_model: String,
  car_number: String,             // Placa
  vehicle_detail: Array,          // Detalles adicionales del vehículo
  is_vehicle_document_uploaded: Boolean,
  
  // Ubicación en Tiempo Real
  providerLocation: [Number],     // [lng, lat] actual - índice 2d
  providerPreviousLocation: [Number],
  bearing: Number,                // Dirección (0-360 grados)
  location_updated_time: Date,
  
  // Ubicación Fija
  address: String,
  city: String,
  cityid: ObjectId,
  country: String,
  country_id: ObjectId,
  zipcode: String,
  
  // Estado del Conductor
  is_active: Number,              // 0 = offline, 1 = online
  is_available: Number,           // 0 = ocupado, 1 = disponible
  is_approved: Number,            // Aprobado por admin
  is_document_uploaded: Number,
  is_documents_expired: Boolean,
  
  // Viajes
  is_trip: [ObjectId],            // Viajes actuales (array)
  
  // Estadísticas
  total_request: Number,
  accepted_request: Number,
  completed_request: Number,
  cancelled_request: Number,
  rejected_request: Number,
  rate: Number,
  rate_count: Number,
  
  // Wallet
  wallet: Number,
  wallet_currency_code: String,
  
  // Partner/Flota
  provider_type: Number,          // 1 = independiente, 2 = flota
  provider_type_id: ObjectId,     // ID del partner si es flota
  is_partner_approved_by_admin: Number,
  
  // Pagos (Stripe Connect)
  account_id: String,             // Stripe account ID
  bank_id: String,
  last_transferred_date: Date,
  
  // Referidos
  referred_by: ObjectId,
  is_referral: Number,
  referral_code: String,
  total_referrals: Number,
  
  // Preferencias
  languages: [ObjectId],          // Idiomas que habla
  received_trip_from_gender: [String], // Preferencia de género de pasajeros
  
  // Zonas (Queue System)
  in_zone_queue: Boolean,
  zone_queue_no: Number,
  zone_queue_id: ObjectId,
  
  // Analytics
  start_online_time: Date,        // Hora en que se puso online
  
  // Configuración
  is_use_google_distance: Boolean,
  device_unique_code: String,
  device_timezone: String,
  app_version: String,
  bio: String,
  gender: String,
  
  created_at: Date,
  updated_at: Date
}
```

#### Índices Importantes:
- `{providerLocation: 1, is_active: 1, is_available: 1}` - Para búsqueda geoespacial
- `{country: 1, service_type: 1, is_approved: 1}`
- `{is_active: 1, is_trip: 1}`
- `{cityid: 1, is_approved: 1}`

---

### 3. **Trip** (Viajes)
**Archivo**: `app/models/trip.js`  
**Colección**: `trips`

#### Campos Principales:
```javascript
{
  unique_id: Number,
  invoice_number: String,
  
  // Participantes
  user_id: ObjectId,
  provider_id: ObjectId,
  user_first_name: String,
  user_last_name: String,
  provider_first_name: String,
  provider_last_name: String,
  
  // Tipo de Servicio
  service_type_id: ObjectId,
  trip_service_city_type_id: ObjectId,
  
  // Asignación de Conductor
  current_provider: ObjectId,     // Conductor al que se le envió request
  confirmed_provider: ObjectId,   // Conductor que aceptó
  current_providers: [ObjectId],  // Historial de conductores contactados
  providers_id_that_rejected_trip: [ObjectId],
  is_favourite_provider: Boolean,
  
  // Estados del Viaje
  is_provider_accepted: Number,   // 0 = pendiente, 1 = aceptado
  is_provider_status: Number,     // 0-7 (estados del viaje)
  is_trip_end: Number,
  is_trip_completed: Number,
  is_trip_cancelled: Number,
  is_trip_cancelled_by_user: Number,
  is_trip_cancelled_by_provider: Number,
  cancel_reason: String,
  
  // Ubicaciones
  source_address: String,
  destination_address: String,
  sourceLocation: [Number],       // [lng, lat]
  destinationLocation: [Number],
  providerLocation: [Number],     // Ubicación del conductor
  providerPreviousLocation: [Number],
  
  // Distancia y Tiempo
  total_distance: Number,         // En km o millas
  total_time: Number,             // En minutos
  total_waiting_time: Number,
  bearing: Number,
  speed: Number,
  
  // Estimaciones Iniciales
  provider_to_user_estimated_distance: Number,
  provider_to_user_estimated_time: Number,
  
  // Costos
  base_distance_cost: Number,
  distance_cost: Number,
  time_cost: Number,
  waiting_time_cost: Number,
  base_price: Number,
  price_per_unit_distance: Number,
  price_per_unit_time: Number,
  cancellation_charges: Number,
  
  // Tarifas Especiales
  is_surge_hours: Number,
  surge_multiplier: Number,
  is_min_fare_used: Number,
  min_fare: Number,
  is_fixed_fare: Boolean,
  fixed_price: Number,
  
  // Extras
  is_tip: Boolean,
  tip_amount: Number,
  is_toll: Boolean,
  toll_amount: Number,
  
  // Totales
  total: Number,                  // Total del viaje
  total_service_price: Number,
  total_admin_tax_price: Number,
  admin_tax_price: Number,
  total_after_wallet_payment: Number,
  remaining_payment: Number,
  
  // Wallet
  wallet_payment: Number,         // Monto pagado con wallet
  
  // Promo Code
  promo_id: ObjectId,
  promo_payment: Number,
  
  // Pagos
  is_paid: Number,
  is_pending_payments: Number,
  payment_id: Number,             // Método de pago
  payment_transaction: Array,     // Historial de transacciones
  payment_error: String,
  payment_error_message: String,
  is_cancellation_fee: Number,
  
  // Conductor - Ganancias
  provider_income: Number,
  provider_have_cash: Number,     // Efectivo que tiene el conductor
  pay_to_provider: Number,        // Lo que se le debe pagar
  is_provider_earning_set_in_wallet: Boolean,
  provider_income_set_in_wallet: Number,
  is_transfered: Boolean,
  
  // Admin - Comisión
  admin_profit: Number,
  admin_profit_on_cash: Number,
  admin_profit_on_card: Number,
  
  // Calificaciones
  is_user_rated: Number,
  is_provider_rated: Number,
  
  // Facturas
  is_user_invoice_show: Number,
  is_provider_invoice_show: Number,
  
  // Programación
  is_schedule_trip: Boolean,
  server_start_time_for_schedule: Date,
  schedule_time: Date,
  
  // Búsqueda de Conductor
  find_nearest_provider_time: Date,
  no_of_time_send_request: Number,
  
  // Zona
  is_trip_inside_zone_queue: Boolean,
  
  // Tipo de Viaje
  trip_type: Number,              // 1 = normal, 2 = city-to-city, etc.
  car_rental_id: ObjectId,
  
  // Hotel (si aplica)
  room_number: String,
  floor: Number,
  
  // Ubicación Administrativa
  city_id: ObjectId,
  country_id: ObjectId,
  
  // Moneda
  currency: String,
  currencycode: String,
  admin_currency: String,
  admin_currencycode: String,
  unit: Number,                   // 0 = km, 1 = millas
  timezone: String,
  
  // Fechas
  complete_date_tag: String,
  complete_date_in_city_timezone: Date,
  start_time: Date,
  accept_time: Date,
  arrive_time: Date,
  begin_trip_time: Date,
  end_time: Date,
  cancel_time: Date,
  
  // Reembolsos
  refund_amount: Number,
  is_amount_refund: Boolean,
  
  // Preferencias
  provider_language: [ObjectId],
  received_trip_from_gender: [String],
  accessibility: [String],
  
  // Tipos de Usuario/Conductor
  user_type: Number,
  provider_type: Number,
  user_type_id: ObjectId,
  provider_type_id: ObjectId,
  
  created_at: Date,
  updated_at: Date
}
```

#### Índices:
- `{sourceLocation: '2d'}` - Geoespacial
- `{user_id: 1, is_trip_completed: 1}`
- `{provider_id: 1, is_trip_completed: 1}`
- `{is_schedule_trip: 1, server_start_time_for_schedule: 1}`

---

### 4. **Admin** (Administradores)
**Archivo**: `app/models/admin.js`  
**Colección**: `admins`

```javascript
{
  unique_id: Number,
  first_name: String,
  last_name: String,
  email: String,
  phone: String,
  password: String,
  picture: String,
  avatar: String,              // Para login social
  
  // Autenticación
  token: String,
  social_unique_id: String,
  login_by: String,            // 'manual', 'google', 'apple'
  
  // Permisos
  role_id: ObjectId,           // Rol del admin
  permissions: Array,          // Permisos específicos
  is_super_admin: Boolean,
  
  // Estado
  is_active: Number,
  is_approved: Number,
  
  // 2FA
  two_factor_secret: String,
  two_factor_enabled: Boolean,
  
  // Sesión
  last_login: Date,
  last_ip: String,
  
  created_at: Date,
  updated_at: Date
}
```

---

### 5. **Settings** (Configuración Global)
**Archivo**: `app/models/admin_settings.js`  
**Colección**: `settings`

```javascript
{
  app_name: String,
  countryname: String,
  adminCurrency: String,        // $, €, etc.
  adminCurrencyCode: String,    // USD, EUR, etc.
  adminTimeZone: String,
  
  // Google Maps
  google_map_key_android: String,
  google_map_key_ios: String,
  google_map_key_browser: String,
  
  // Firebase
  firebase_server_key: String,
  firebase_admins: Array,       // Múltiples proyectos Firebase
  
  // Stripe
  stripe_secret_key: String,
  stripe_publishable_key: String,
  
  // Twilio
  twilio_account_sid: String,
  twilio_auth_token: String,
  twilio_phone_number: String,
  
  // Email
  email_from: String,
  smtp_host: String,
  smtp_port: Number,
  smtp_user: String,
  smtp_password: String,
  
  // Configuración de Viajes
  default_Search_radious: Number,
  provider_timeout: Number,
  surge_multiplier: Number,
  
  // Referidos
  referral_bonus_to_user: Number,
  referral_bonus_to_provider: Number,
  
  // Comisiones
  admin_commission_percentage: Number,
  
  created_at: Date,
  updated_at: Date
}
```

---

## 📦 OTROS MODELOS IMPORTANTES

### 6. **City** - Ciudades
```javascript
{
  unique_id: Number,
  city_name: String,
  country_id: ObjectId,
  timezone: String,
  location: [Number],          // [lng, lat]
  is_active: Boolean
}
```

### 7. **Country** - Países
```javascript
{
  unique_id: Number,
  country_name: String,
  country_code: String,
  country_phone_code: String,
  currency: String,
  currency_code: String,
  is_active: Boolean
}
```

### 8. **CityType** (Service Types)
```javascript
{
  unique_id: Number,
  type_name: String,           // Sedan, SUV, Luxury, etc.
  vehicle_image: String,
  base_price: Number,
  price_per_unit_distance: Number,
  price_per_unit_time: Number,
  min_fare: Number,
  cancellation_charges: Number,
  city_id: ObjectId,
  is_active: Boolean
}
```

### 9. **Card** - Tarjetas de Pago
```javascript
{
  user_id: ObjectId,
  user_type: Number,
  card_id: String,             // Stripe card ID
  last_four: String,
  brand: String,               // Visa, Mastercard, etc.
  exp_month: Number,
  exp_year: Number,
  is_default: Boolean
}
```

### 10. **PromoCode** - Códigos Promocionales
```javascript
{
  unique_id: Number,
  promo_code: String,
  promo_type: Number,          // 1 = porcentaje, 2 = monto fijo
  promo_value: Number,
  max_discount_value: Number,
  min_fare_to_apply: Number,
  start_date: Date,
  end_date: Date,
  max_use_per_user: Number,
  total_use: Number,
  is_active: Boolean
}
```

### 11. **WalletHistory** - Historial de Wallet
```javascript
{
  unique_id: Number,
  user_id: ObjectId,
  user_type: Number,           // 1 = user, 2 = provider
  amount: Number,
  type: Number,                // 1 = crédito, 2 = débito
  description: String,
  trip_id: ObjectId,
  created_at: Date
}
```

### 12. **PaymentTransaction** - Transacciones
```javascript
{
  unique_id: Number,
  trip_id: ObjectId,
  user_id: ObjectId,
  provider_id: ObjectId,
  amount: Number,
  payment_method: String,      // card, cash, wallet
  stripe_charge_id: String,
  status: String,              // pending, completed, failed
  created_at: Date
}
```

### 13. **Reviews** - Calificaciones
```javascript
{
  trip_id: ObjectId,
  user_id: ObjectId,
  provider_id: ObjectId,
  rate_by: Number,             // 1 = user, 2 = provider
  rating: Number,              // 1-5
  review: String,
  created_at: Date
}
```

### 14. **Documents** - Tipos de Documentos
```javascript
{
  unique_id: Number,
  document_name: String,
  is_required: Boolean,
  is_active: Boolean
}
```

### 15. **ProviderDocument** - Documentos del Conductor
```javascript
{
  provider_id: ObjectId,
  document_id: ObjectId,
  document_file: String,
  expiry_date: Date,
  is_approved: Number,         // 0 = pendiente, 1 = aprobado, 2 = rechazado
  reject_reason: String
}
```

---

## 🔗 RELACIONES ENTRE MODELOS

```
User
  ├── has many → Trip (user_id)
  ├── has many → Card (user_id)
  ├── has many → WalletHistory (user_id)
  ├── has many → Reviews (user_id)
  └── belongs to → Corporate (corporate_ids)

Provider
  ├── has many → Trip (provider_id)
  ├── has many → ProviderDocument (provider_id)
  ├── has many → WalletHistory (user_id, user_type=2)
  ├── has many → Reviews (provider_id)
  ├── belongs to → CityType (service_type)
  ├── belongs to → City (cityid)
  ├── belongs to → Country (country_id)
  └── belongs to → Partner (provider_type_id)

Trip
  ├── belongs to → User (user_id)
  ├── belongs to → Provider (provider_id)
  ├── belongs to → CityType (service_type_id)
  ├── belongs to → PromoCode (promo_id)
  ├── belongs to → City (city_id)
  ├── belongs to → Country (country_id)
  ├── has many → Reviews
  └── has many → PaymentTransaction

CityType (Service Type)
  ├── belongs to → City (city_id)
  └── has many → Provider
  └── has many → Trip

City
  ├── belongs to → Country (country_id)
  ├── has many → CityType
  └── has many → Provider

Admin
  └── belongs to → Role (role_id)
```

---

## 📝 LISTA COMPLETA DE MODELOS (49)

1. user
2. provider
3. trip
4. admin
5. admin_settings (settings)
6. city
7. country
8. type
9. citytype (service types)
10. card
11. promo_code
12. user_promo_used
13. reviews
14. documents
15. provider_document
16. provider_vehicle_document
17. user_document
18. payment_transaction
19. wallet_history
20. emergency_contact_detail
21. provider_daily_earning
22. provider_weekly_earning
23. partner
24. partner_weekly_earning
25. partner_vehicle_document
26. dispatcher
27. bank_detail
28. hotel
29. citytocity
30. airport
31. airporttocity
32. cityzone
33. redzone_area
34. zonevalue
35. trip_location
36. trip_service
37. sms_detail
38. email_detail
39. information
40. languages
41. corporate
42. transfer_history
43. provider_daily_analytic
44. admin_notification
45. admin_notification_settings
46. role
47. task
48. support_ticket
49. activity_log

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
