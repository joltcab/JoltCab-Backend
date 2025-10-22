# 🎮 CONTROLADORES - LÓGICA DE NEGOCIO

## 📂 Estructura de Controladores

```
app/
├── controllers/              # 28 controladores principales (API móvil)
├── admin_controllers/        # 45 controladores de admin
├── user_controllers/         # 5 controladores web de usuarios
├── provider_controllers/     # 3 controladores web de conductores
└── corporate_controllers/    # 2 controladores corporativos
```

---

## 🔑 CONTROLADORES PRINCIPALES

### 1. **users.js** - Gestión de Usuarios
**Archivo**: `app/controllers/users.js`  
**Líneas**: ~3,500

#### Funciones Principales:
```javascript
// Registro y Autenticación
check_user_registered(req, res)
get_otp(req, res)
verification(req, res)
user_register(req, res)
user_login(req, res)
forgotpassword(req, res)
update_password(req, res)
logout(req, res)

// Perfil
get_user_detail(req, res)
user_update(req, res)
update_device_token(req, res)

// Wallet
add_wallet_amount(req, res)
change_user_wallet_status(req, res)

// Direcciones
set_home_address(req, res)
get_home_address(req, res)

// Conductores Favoritos
add_favourite_driver(req, res)
get_favourite_driver(req, res)
remove_favourite_driver(req, res)
get_all_driver_list(req, res)

// Referidos
apply_referral_code(req, res)
get_user_referal_credit(req, res)

// Estimación de Tarifa
getfareestimate(req, res)

// Promo Codes
apply_promo_code(req, res)
remove_promo_code(req, res)

// Configuración
get_user_setting_detail(req, res)
get_user_privacy_policy(req, res)
get_user_terms_and_condition(req, res)
```

#### Lógica Importante:
- **Registro**: Hash de password con bcryptjs, generación de token único
- **Login Social**: Verificación con Firebase/JWKS, auto-registro
- **Wallet**: Integración con Stripe para agregar fondos
- **Referidos**: Sistema de créditos automáticos
- **Estimación**: Cálculo con Google Maps Distance Matrix API

---

### 2. **providers.js** - Gestión de Conductores
**Archivo**: `app/controllers/providers.js`  
**Líneas**: ~5,000

#### Funciones Principales:
```javascript
// Registro y Autenticación
check_provider_registered(req, res)
provider_get_otp(req, res)
provider_verification(req, res)
providerregister(req, res)
provider_login(req, res)
provider_forgotpassword(req, res)

// Perfil
getproviderdetail(req, res)
providerupdate(req, res)
update_provider_device_token(req, res)

// Estado y Ubicación
provider_is_online(req, res)
provider_is_offline(req, res)
update_location(req, res)
update_location_socket(data, callback)  // Para Socket.IO

// Documentos
upload_provider_document(req, res)
get_provider_documents(req, res)

// Ganancias
get_provider_earning(req, res)
provider_request_withdrawal(req, res)

// Búsqueda Geoespacial
find_near_by_provider(location, service_type, callback)
```

#### Lógica Importante:
- **Geolocalización**: Uso de índices 2d de MongoDB para búsqueda rápida
- **Estado Online**: Control de disponibilidad en tiempo real
- **Documentos**: Validación de expiración, aprobación por admin
- **Ganancias**: Cálculo de comisiones, retención de efectivo

---

### 3. **trip.js** - Gestión de Viajes
**Archivo**: `app/controllers/trip.js`  
**Líneas**: ~8,000+ (el más grande)

#### Funciones Principales:
```javascript
// Crear Viaje
create(req, res)
provider_create(req, res)
send_request_from_dispatcher(req, res)

// Asignación de Conductor
find_nearest_provider(trip_id, callback)
send_request_to_provider(trip_id, provider_id, callback)

// Estados del Viaje
user_get_trip_status(req, res)
providergettripstatus(req, res)
responds_trip(req, res)                // Conductor acepta/rechaza
provider_set_trip_status(req, res)     // Cambiar estado
provider_complete_trip(req, res)

// Cancelación
trip_cancel_by_user(req, res)
trip_cancel_by_provider(req, res)
trip_cancel_by_admin(req, res)

// Pagos
pay_payment(req, res)
pay_pending_payment(req, res)
calculate_trip_fare(trip, callback)

// Historial
user_history(req, res)
provider_history(req, res)
user_tripdetail(req, res)
provider_tripdetail(req, res)

// Calificaciones
user_rating(req, res)
provider_rating(req, res)

// Facturas
user_invoice(req, res)
provider_invoice(req, res)

// Utilidades
check_destination(req, res)
user_setdestination(req, res)
get_near_by_provider(req, res)
```

#### Lógica Compleja:

**1. Creación de Viaje:**
```javascript
create(req, res) {
  1. Validar datos del usuario
  2. Buscar conductores cercanos (radio configurable)
  3. Calcular tarifa estimada (Google Maps)
  4. Aplicar surge pricing si aplica
  5. Aplicar promo code si existe
  6. Crear documento Trip en MongoDB
  7. Enviar request al conductor más cercano
  8. Iniciar timeout (60 segundos default)
  9. Emitir evento Socket.IO al conductor
  10. Retornar trip_id al usuario
}
```

**2. Asignación de Conductor:**
```javascript
find_nearest_provider(trip_id) {
  1. Obtener trip de MongoDB
  2. Buscar conductores con:
     - is_active = 1 (online)
     - is_available = 1 (disponible)
     - service_type = trip.service_type_id
     - Dentro del radio de búsqueda
     - No en providers_id_that_rejected_trip
  3. Ordenar por distancia (índice geoespacial)
  4. Enviar request al primero
  5. Si rechaza o timeout, enviar al siguiente
  6. Si no hay más conductores, cancelar viaje
}
```

**3. Cálculo de Tarifa:**
```javascript
calculate_trip_fare(trip) {
  base_price = service_type.base_price
  distance_cost = distance * service_type.price_per_unit_distance
  time_cost = time * service_type.price_per_unit_time
  waiting_cost = waiting_time * service_type.waiting_price
  
  subtotal = base_price + distance_cost + time_cost + waiting_cost
  
  if (surge_hours) {
    subtotal *= surge_multiplier
  }
  
  if (subtotal < min_fare) {
    subtotal = min_fare
  }
  
  tax = subtotal * (admin_tax_percentage / 100)
  total = subtotal + tax + toll_amount + tip_amount
  
  if (promo_code) {
    discount = calculate_promo_discount(promo_code, total)
    total -= discount
  }
  
  if (use_wallet) {
    wallet_payment = min(user.wallet, total)
    total -= wallet_payment
  }
  
  provider_income = subtotal - (subtotal * admin_commission / 100)
  admin_profit = subtotal * (admin_commission / 100)
  
  return { total, provider_income, admin_profit }
}
```

---

### 4. **payments.js** - Procesamiento de Pagos
**Archivo**: `app/controllers/payments.js`

```javascript
// Stripe
process_card_payment(trip_id, card_id, amount)
create_stripe_customer(user)
add_card_to_stripe(user_id, stripe_token)

// Wallet
deduct_from_wallet(user_id, amount)
add_to_wallet(user_id, amount, description)

// Provider Payouts
transfer_to_provider(provider_id, amount)
create_stripe_connect_account(provider)
```

---

### 5. **cron.js** - Tareas Programadas
**Archivo**: `app/controllers/cron.js`  
**Líneas**: ~2,500

```javascript
// Viajes Programados
process_scheduled_trips()
  - Busca viajes con schedule_time <= now
  - Inicia proceso de asignación de conductor

// Ganancias
calculate_daily_earnings()
calculate_weekly_earnings()
calculate_monthly_earnings()

// Limpieza
clean_expired_trips()
clean_old_sessions()

// Notificaciones
send_trip_reminders()
send_document_expiry_reminders()

// Reportes
generate_daily_reports()
send_admin_summary_email()
```

---

### 6. **emails.js** - Envío de Emails
**Archivo**: `app/controllers/emails.js`

```javascript
send_welcome_email(user)
send_otp_email(email, otp)
send_trip_receipt(trip_id)
send_password_reset(email, reset_link)
send_document_approved(provider_id)
send_document_rejected(provider_id, reason)
send_payout_notification(provider_id, amount)
```

---

### 7. **whatsapp.js** - Integración WhatsApp
**Archivo**: `app/controllers/whatsapp.js`

```javascript
handle_incoming_message(req, res)
send_trip_notification(trip_id, provider_phone)
send_trip_receipt(trip_id, user_phone)
send_otp_via_whatsapp(phone, otp)
```

---

### 8. **ai.js** - Integración con OpenAI
**Archivo**: `app/controllers/ai.js`

```javascript
chat_with_ai(req, res)
  - Chatbot para soporte al cliente
  
suggest_dynamic_pricing(trip_data)
  - Sugerencia de precios basada en demanda
  
analyze_trip_patterns(user_id)
  - Análisis de comportamiento del usuario
  
predict_demand(city_id, datetime)
  - Predicción de demanda para surge pricing
```

---

## 👨‍💼 CONTROLADORES DE ADMIN

### 1. **admin.js** - Autenticación de Admin
```javascript
admin_login(req, res)
admin_social_login(req, res)
admin_logout(req, res)
get_admin_profile(req, res)
update_admin_profile(req, res)
change_admin_password(req, res)
```

### 2. **dashboard.js** - Dashboard
```javascript
get_dashboard_stats(req, res)
  - Total users, providers, trips
  - Revenue today, this week, this month
  - Active trips
  - Pending approvals
  - Charts data
```

### 3. **provider.js** - Gestión de Conductores (Admin)
```javascript
get_providers(req, res)
get_provider_detail(req, res)
approve_provider(req, res)
reject_provider(req, res)
block_provider(req, res)
approve_document(req, res)
reject_document(req, res)
delete_provider(req, res)
```

### 4. **user.js** - Gestión de Usuarios (Admin)
```javascript
get_users(req, res)
get_user_detail(req, res)
block_user(req, res)
delete_user(req, res)
add_wallet_credit(req, res)
```

### 5. **settings.js** - Configuración Global
```javascript
get_settings(req, res)
update_settings(req, res)
update_firebase_admins(req, res)
update_stripe_keys(req, res)
update_twilio_config(req, res)
update_email_config(req, res)
```

---

## 🔄 FLUJO TÍPICO DE UN CONTROLADOR

```javascript
module.exports.function_name = async function(req, res) {
  try {
    // 1. Validar parámetros
    if (!req.body.token) {
      return res.json({
        success: false,
        message: 'Token required'
      });
    }
    
    // 2. Verificar autenticación
    const User = mongoose.model('user');
    const user = await User.findOne({ token: req.body.token });
    
    if (!user) {
      return res.json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    // 3. Lógica de negocio
    const result = await performBusinessLogic(user, req.body);
    
    // 4. Actualizar base de datos
    await saveToDatabase(result);
    
    // 5. Enviar notificaciones (si aplica)
    await sendPushNotification(user.device_token, 'Success');
    
    // 6. Emitir evento Socket.IO (si aplica)
    io.emit('event_name', { data: result });
    
    // 7. Retornar respuesta
    return res.json({
      success: true,
      message: 'Operation successful',
      data: result
    });
    
  } catch (error) {
    console.error('Error:', error);
    return res.json({
      success: false,
      message: error.message
    });
  }
};
```

---

## 📊 ESTADÍSTICAS

- **Total de funciones**: ~500+
- **Controlador más grande**: trip.js (~8,000 líneas)
- **Promedio por controlador**: ~1,500 líneas
- **Uso de async/await**: 80%
- **Callbacks legacy**: 20%

---

**Recomendaciones para Base44:**
1. Refactorizar controladores grandes en servicios
2. Implementar validación con Joi/Zod
3. Separar lógica de negocio de lógica de presentación
4. Usar TypeScript para type safety
5. Implementar tests unitarios
6. Documentar con JSDoc

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
