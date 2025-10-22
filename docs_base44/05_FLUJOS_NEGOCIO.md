# 🔄 FLUJOS DE NEGOCIO PRINCIPALES

## 1. 🚕 FLUJO COMPLETO DE UN VIAJE

### Fase 1: Solicitud de Viaje
```
Usuario (App Móvil)
  ↓
1. Abre app → Muestra mapa con ubicación actual
2. Ingresa destino → Google Places Autocomplete
3. Selecciona tipo de servicio (Sedan, SUV, etc.)
4. Ve estimación de tarifa
5. Aplica promo code (opcional)
6. Click "Request Ride"
  ↓
POST /createtrip
  ↓
Backend (trip.js → create)
  ↓
7. Valida datos del usuario
8. Calcula distancia y tiempo (Google Maps Distance Matrix)
9. Calcula tarifa:
   - Base price
   - Distance cost
   - Time cost
   - Surge multiplier (si aplica)
   - Descuento promo
10. Crea documento Trip en MongoDB
11. Busca conductores cercanos:
    - Geolocalización (índice 2d)
    - Radio: 5km default
    - Filtros: online, disponible, mismo service_type
12. Ordena por distancia
13. Envía request al conductor #1
  ↓
Socket.IO → Emit 'new_trip_request' al conductor
  ↓
Push Notification → Firebase/APNs
  ↓
Usuario ve: "Buscando conductor..."
```

### Fase 2: Asignación de Conductor
```
Conductor (App Móvil)
  ↓
1. Recibe notificación push
2. App muestra request con:
   - Nombre del usuario
   - Ubicación pickup
   - Destino
   - Tarifa estimada
   - Tiempo para llegar al usuario
3. Tiene 60 segundos para responder
  ↓
Opción A: Acepta
  ↓
POST /respondstrip { is_accept: 1 }
  ↓
Backend (trip.js → responds_trip)
  ↓
4. Actualiza trip:
   - provider_id = conductor
   - is_provider_accepted = 1
   - is_provider_status = 1 (accepted)
5. Notifica al usuario
  ↓
Socket.IO → Emit al usuario
  ↓
Usuario ve:
  - Foto del conductor
  - Nombre, calificación
  - Vehículo (modelo, placa)
  - Ubicación en tiempo real
  - Tiempo estimado de llegada
  ↓
Opción B: Rechaza o Timeout
  ↓
Backend
  ↓
6. Agrega conductor a lista de rechazados
7. Busca siguiente conductor cercano
8. Repite proceso
9. Si no hay más conductores → Cancela viaje
```

### Fase 3: Conductor en Camino
```
Conductor
  ↓
1. Navega hacia el usuario
2. App envía ubicación cada 5 segundos
  ↓
Socket.IO → 'update_location'
  ↓
Backend (providers.js → update_location_socket)
  ↓
3. Actualiza providerLocation en Trip
4. Calcula bearing (dirección)
5. Calcula ETA con Google Maps
  ↓
Socket.IO → Emit al usuario
  ↓
Usuario ve:
  - Conductor moviéndose en mapa en tiempo real
  - ETA actualizado
  ↓
Conductor llega
  ↓
POST /settripstatus { is_provider_status: 2 }
  ↓
Backend
  ↓
6. Actualiza trip.is_provider_status = 2 (arrived)
7. Guarda arrive_time
8. Notifica al usuario
  ↓
Usuario recibe: "Tu conductor ha llegado"
```

### Fase 4: Viaje en Curso
```
Conductor
  ↓
1. Usuario sube al vehículo
2. Conductor click "Iniciar Viaje"
  ↓
POST /settripstatus { is_provider_status: 3 }
  ↓
Backend
  ↓
3. Actualiza trip.is_provider_status = 3 (started)
4. Guarda begin_trip_time
5. Inicia contador de tiempo
  ↓
Durante el viaje:
  - Tracking en tiempo real continúa
  - Se acumula distancia y tiempo
  - Usuario puede cambiar destino (si configurado)
  ↓
Conductor llega al destino
  ↓
POST /settripstatus { is_provider_status: 4 }
  ↓
Backend
  ↓
6. Actualiza trip.is_provider_status = 4 (arrived at destination)
```

### Fase 5: Finalización y Pago
```
Conductor
  ↓
1. Click "Completar Viaje"
  ↓
POST /completetrip {
  trip_id,
  total_distance,
  total_time,
  waiting_time,
  toll_amount (opcional),
  tip_amount (opcional)
}
  ↓
Backend (trip.js → provider_complete_trip)
  ↓
2. Calcula tarifa final:
   base_price = service_type.base_price
   distance_cost = distance * price_per_km
   time_cost = time * price_per_min
   waiting_cost = waiting_time * waiting_price
   
   subtotal = base + distance + time + waiting
   
   if (surge_hours) subtotal *= surge_multiplier
   if (subtotal < min_fare) subtotal = min_fare
   
   tax = subtotal * tax_percentage
   total = subtotal + tax + toll + tip
   
   if (promo_code) total -= discount
   
3. Calcula comisiones:
   admin_commission = subtotal * commission_percentage
   provider_income = subtotal - admin_commission
   
4. Procesa pago según método:
   
   A) Tarjeta:
      - Stripe charge
      - Si falla → is_pending_payments = 1
      - Si éxito → is_paid = 1
      
   B) Efectivo:
      - provider_have_cash += total
      - is_paid = 1
      
   C) Wallet:
      - Deduce de user.wallet
      - Si insuficiente → cobra resto con tarjeta
      
5. Actualiza ganancias del conductor:
   - provider.wallet += provider_income (si tarjeta)
   - provider_have_cash += total (si efectivo)
   
6. Actualiza estadísticas:
   - user.completed_request++
   - provider.completed_request++
   
7. Guarda trip:
   - is_trip_completed = 1
   - is_trip_end = 1
   - end_time = now
   - complete_date_tag = "YYYY-MM-DD"
   
8. Limpia estados:
   - user.current_trip_id = null
   - provider.is_available = 1
   - provider.is_trip = []
   
9. Envía facturas por email
  ↓
Usuario y Conductor reciben:
  - Factura detallada
  - Opción de calificar
```

### Fase 6: Calificaciones
```
Usuario
  ↓
POST /usergiverating {
  trip_id,
  rating: 1-5,
  review: "Excelente servicio"
}
  ↓
Backend
  ↓
1. Guarda review en colección 'reviews'
2. Actualiza calificación del conductor:
   provider.rate = (rate * rate_count + new_rating) / (rate_count + 1)
   provider.rate_count++
3. trip.is_user_rated = 1
  ↓
Conductor (similar)
  ↓
POST /providergiverating
  ↓
Actualiza user.rate y user.rate_count
```

---

## 2. 👤 FLUJO DE REGISTRO DE USUARIO

```
Usuario
  ↓
1. Abre app → Click "Registrarse"
  ↓
2. Ingresa teléfono
  ↓
POST /check_user_registered { phone }
  ↓
Backend
  ↓
3. Verifica si existe
   - Si existe → "Ya registrado, inicia sesión"
   - Si no existe → Continúa
  ↓
POST /get_otp { phone }
  ↓
Backend
  ↓
4. Genera OTP (6 dígitos)
5. Envía SMS via Twilio
6. Guarda OTP en memoria/Redis (5 min TTL)
  ↓
Usuario
  ↓
7. Ingresa OTP
  ↓
POST /verification { phone, otp }
  ↓
Backend
  ↓
8. Verifica OTP
   - Si correcto → Continúa
   - Si incorrecto → "OTP inválido"
  ↓
Usuario
  ↓
9. Completa perfil:
   - Nombre
   - Email
   - Password
   - Foto (opcional)
   - Código de referido (opcional)
  ↓
POST /userregister { ... }
  ↓
Backend (users.js → user_register)
  ↓
10. Valida datos
11. Hash password (bcryptjs)
12. Genera token único
13. Genera referral_code único
14. Si hay código de referido:
    - Valida código
    - Agrega crédito al nuevo usuario
    - Agrega crédito al referidor
    - Incrementa total_referrals del referidor
15. Crea documento User en MongoDB
16. Envía email de bienvenida
  ↓
Response: { success: true, user, token }
  ↓
Usuario
  ↓
17. Guarda token en app
18. Redirige a home
```

---

## 3. 🚗 FLUJO DE REGISTRO DE CONDUCTOR

```
Conductor
  ↓
1. Descarga app → Click "Registrarse como conductor"
  ↓
2. Verifica teléfono (igual que usuario)
  ↓
3. Completa perfil:
   - Datos personales
   - Ciudad
   - Tipo de servicio (Sedan, SUV, etc.)
   - Datos del vehículo (modelo, placa)
  ↓
POST /providerregister { ... }
  ↓
Backend
  ↓
4. Crea documento Provider:
   - is_approved = 0 (pendiente)
   - is_document_uploaded = 0
  ↓
5. Solicita documentos:
   - Licencia de conducir
   - Registro del vehículo
   - Seguro
   - Antecedentes penales
   - Foto del vehículo
  ↓
Conductor
  ↓
6. Sube documentos
  ↓
POST /upload_provider_document (múltiples veces)
  ↓
Backend
  ↓
7. Guarda documentos en S3/local
8. Crea ProviderDocument:
   - is_approved = 0 (pendiente)
9. Notifica a admin
  ↓
Admin
  ↓
10. Revisa documentos en panel
11. Aprueba o rechaza cada documento
  ↓
POST /admin/provider/approve_document
  ↓
Backend
  ↓
12. Si todos aprobados:
    - provider.is_approved = 1
    - provider.is_document_uploaded = 1
    - Envía email de aprobación
    - Envía push notification
13. Si alguno rechazado:
    - Envía email con razón
    - Conductor debe volver a subir
  ↓
Conductor
  ↓
14. Recibe aprobación
15. Puede empezar a recibir viajes
```

---

## 4. 💳 FLUJO DE PAGO CON TARJETA

```
Usuario
  ↓
1. Agrega tarjeta en app
  ↓
POST /add_card { stripe_token }
  ↓
Backend (card.js)
  ↓
2. Crea/obtiene Stripe Customer
3. Agrega tarjeta al customer
4. Guarda card_id en MongoDB
  ↓
Durante un viaje completado:
  ↓
Backend (trip.js → pay_payment)
  ↓
5. Obtiene tarjeta default del usuario
6. Calcula monto total
7. Crea Stripe Charge:
   stripe.charges.create({
     amount: total * 100,
     currency: 'usd',
     customer: user.stripe_customer_id,
     source: card.card_id,
     description: `Trip #${trip.unique_id}`,
     metadata: { trip_id }
   })
8. Si éxito:
   - trip.is_paid = 1
   - Guarda transaction en PaymentTransaction
   - Transfiere a conductor (Stripe Connect)
9. Si falla:
   - trip.is_pending_payments = 1
   - Guarda error
   - Notifica al usuario
   - Usuario puede reintentar
```

---

## 5. 🔔 FLUJO DE NOTIFICACIONES

```
Evento (ej: nuevo viaje)
  ↓
Backend
  ↓
1. Determina destinatarios
2. Prepara mensaje
  ↓
Push Notification (Firebase/APNs)
  ↓
3. Obtiene device_token del usuario/conductor
4. Envía via Firebase Admin SDK:
   admin.messaging().send({
     token: device_token,
     notification: {
       title: "Nuevo viaje",
       body: "Tienes un nuevo viaje cerca"
     },
     data: {
       trip_id: "123",
       type: "new_trip"
     }
   })
  ↓
Socket.IO (Tiempo Real)
  ↓
5. Emite evento:
   io.emit(user_id, {
     type: 'new_trip',
     data: trip
   })
  ↓
Email (Opcional)
  ↓
6. Envía email con Nodemailer:
   - Factura
   - Confirmación
   - Recordatorios
  ↓
SMS (Opcional)
  ↓
7. Envía SMS con Twilio:
   - OTP
   - Confirmaciones importantes
```

---

## 6. 💰 FLUJO DE RETIRO DE CONDUCTOR

```
Conductor
  ↓
1. Ve saldo en wallet
2. Click "Retirar fondos"
3. Ingresa monto
  ↓
POST /provider_request_withdrawal { amount }
  ↓
Backend
  ↓
4. Valida:
   - Monto <= wallet
   - Monto >= mínimo (ej: $50)
   - Conductor tiene cuenta bancaria
5. Crea PendingPayment:
   - status = 'pending'
6. Notifica a admin
  ↓
Admin
  ↓
7. Revisa solicitud en panel
8. Procesa pago:
   
   Opción A: Stripe Connect
   stripe.transfers.create({
     amount: amount * 100,
     currency: 'usd',
     destination: provider.account_id
   })
   
   Opción B: Manual (banco)
   - Marca como procesado
   - Ingresa referencia bancaria
  ↓
POST /admin/payment/process
  ↓
Backend
  ↓
9. Actualiza:
   - provider.wallet -= amount
   - pending_payment.status = 'completed'
   - Crea TransferHistory
10. Notifica a conductor
```

---

## 7. 🎁 FLUJO DE PROMO CODE

```
Admin
  ↓
1. Crea promo code en panel
  ↓
POST /admin/promo-code/create {
  promo_code: "SUMMER20",
  promo_type: 1,  // 1=porcentaje, 2=monto fijo
  promo_value: 20,
  max_discount_value: 10,
  min_fare_to_apply: 5,
  start_date: "2025-06-01",
  end_date: "2025-08-31",
  max_use_per_user: 3
}
  ↓
Usuario
  ↓
2. Antes de solicitar viaje, ingresa código
  ↓
POST /apply_promo_code { promo_code, trip_fare }
  ↓
Backend (users.js → apply_promo_code)
  ↓
3. Valida:
   - Código existe y está activo
   - Fecha actual entre start_date y end_date
   - trip_fare >= min_fare_to_apply
   - Usuario no ha excedido max_use_per_user
4. Calcula descuento:
   if (promo_type == 1) {  // Porcentaje
     discount = trip_fare * (promo_value / 100)
     if (discount > max_discount_value) {
       discount = max_discount_value
     }
   } else {  // Monto fijo
     discount = promo_value
   }
5. Guarda en sesión
  ↓
Response: { success: true, discount, promo_id }
  ↓
Usuario ve: "Descuento de $X aplicado"
  ↓
Al completar viaje:
  ↓
Backend
  ↓
6. Aplica descuento al total
7. Incrementa:
   - promo_code.total_use++
   - user.promo_count++
8. Crea UserPromoUsed
```

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
