# Schema PostgreSQL - Notas Importantes

## Diferencias con MongoDB

### 1. Campos de Promo Codes
```javascript
// MongoDB usaba:
promoCode: String

// PostgreSQL usa:
promocode: varchar  // ⚠️ Todo minúsculas, sin camelCase
```

### 2. Service Types
```javascript
// MongoDB usaba:
name: String

// PostgreSQL usa:
typeName: varchar  // ⚠️ No usa 'name', sino 'typeName'
```

### 3. Status de Trips
```javascript
// MongoDB usaba:
tripStatus: String  // 'pending', 'accepted', 'started', 'completed', etc.

// PostgreSQL usa múltiples flags:
isProviderAccepted: integer      // 0 or 1
isProviderStatus: integer         // 0 or 1
isTripCompleted: integer          // 0 or 1  ✅ Usar para trips completados
isTripCancelled: integer          // 0 or 1
isTripCancelledByUser: integer    // 0 or 1
isTripCancelledByProvider: integer // 0 or 1
isTripEnd: integer                // 0 or 1
```

**⚠️ IMPORTANTE:** No existe un campo único `tripStatus`. El status se determina por combinación de flags.

### 4. User Promo Used
```javascript
// MongoDB usaba:
promoCodeId: ObjectId

// PostgreSQL usa:
promoId: integer  // ⚠️ No 'promoCodeId', sino 'promoId'
```

### 5. Ubicaciones (Locations)
```javascript
// MongoDB usaba:
location: {
  type: 'Point',
  coordinates: [lng, lat]  // GeoJSON format
}

// PostgreSQL usa campos separados:
sourceLocationLat: numeric
sourceLocationLng: numeric
destinationLocationLat: numeric
destinationLocationLng: numeric
providerLocationLat: numeric
providerLocationLng: numeric
```

## Patrones de Mapeo

### Determinar Status de Trip
```javascript
// En lugar de: trip.tripStatus === 'completed'
// Usar:
trip.isTripCompleted === 1

// En lugar de: trip.tripStatus === 'cancelled'
// Usar:
trip.isTripCancelled === 1

// En lugar de: trip.tripStatus === 'accepted'
// Usar:
trip.isProviderAccepted === 1

// Trip activo (pending/started):
trip.isTripCompleted === 0 && trip.isTripCancelled === 0
```

### Trabajar con Promo Codes
```javascript
// Buscar promo code:
const promo = await db.select().from(promoCodes)
  .where(eq(promoCodes.promocode, code.toUpperCase()))  // ⚠️ 'promocode' minúsculas

// Verificar uso:
const used = await db.select().from(userPromoUsed)
  .where(and(
    eq(userPromoUsed.userId, userId),
    eq(userPromoUsed.promoId, promoId)  // ⚠️ 'promoId' no 'promoCodeId'
  ))
```

### Trabajar con Service Types
```javascript
// Obtener nombre del servicio:
const service = await db.select().from(serviceTypes)
  .where(eq(serviceTypes.id, serviceTypeId))

console.log(service.typeName)  // ⚠️ 'typeName' no 'name'
```

## Campos Booleanos vs Integers

PostgreSQL usa `integer` (0/1) para muchos flags que MongoDB usaba como `Boolean`:

```javascript
// INCORRECTO:
eq(cards.isDefault, true)
eq(trips.isTripCompleted, true)
eq(promoCodes.isActive, true)

// CORRECTO:
eq(cards.isDefault, 1)
eq(trips.isTripCompleted, 1)
eq(promoCodes.state, 1)  // ⚠️ promoCodes usa 'state' no 'isActive'
```

## Resumen de Cambios Clave

| MongoDB | PostgreSQL | Notas |
|---------|------------|-------|
| `_id` | `id` | Serial auto-increment |
| `promoCode` | `promocode` | Todo minúsculas |
| `tripStatus` | `isTripCompleted`, `isTripCancelled`, etc. | Múltiples flags |
| `promoCodeId` | `promoId` | Diferente nombre |
| `name` (service types) | `typeName` | Diferente nombre |
| `Boolean` | `integer` (0/1) | Flags numéricos |
| `location.coordinates` | `lat` y `lng` separados | Campos individuales |
| `isActive` (promos) | `state` | Diferente nombre |

## Recomendaciones

1. **Siempre verificar el schema** antes de escribir queries
2. **Usar helpers** que ya manejan estos detalles
3. **Probar queries** con datos reales antes de deploy
4. **Documentar conversiones** cuando se migran controladores
