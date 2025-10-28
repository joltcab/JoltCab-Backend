# 🗺️ Configurar Google Maps API - Guía Completa

## ⚠️ Problema Actual

**Error:** `REQUEST_DENIED`

**Causa:** La API key de Google Maps no está configurada o no tiene los permisos necesarios.

---

## 📋 Pasos para Configurar Google Maps API

### 1️⃣ Crear Proyecto en Google Cloud Console

1. Ve a: https://console.cloud.google.com/
2. Click en el selector de proyecto (arriba a la izquierda)
3. Click en "New Project"
4. Nombre: `JoltCab` (o el que prefieras)
5. Click en "Create"

---

### 2️⃣ Habilitar APIs Necesarias

Ve a: **APIs & Services > Library**

Busca y habilita las siguientes APIs:

#### ✅ APIs Requeridas:

1. **Maps SDK for iOS**
   - Para renderizar mapas en iOS
   - https://console.cloud.google.com/apis/library/maps-ios-backend.googleapis.com

2. **Maps SDK for Android**
   - Para renderizar mapas en Android
   - https://console.cloud.google.com/apis/library/maps-android-backend.googleapis.com

3. **Places API**
   - Para autocompletado de direcciones
   - https://console.cloud.google.com/apis/library/places-backend.googleapis.com

4. **Geocoding API**
   - Para convertir direcciones a coordenadas
   - https://console.cloud.google.com/apis/library/geocoding-backend.googleapis.com

5. **Directions API**
   - Para calcular rutas
   - https://console.cloud.google.com/apis/library/directions-backend.googleapis.com

6. **Distance Matrix API**
   - Para calcular distancias múltiples
   - https://console.cloud.google.com/apis/library/distance-matrix-backend.googleapis.com

7. **Maps JavaScript API** (Opcional)
   - Para admin panel web
   - https://console.cloud.google.com/apis/library/maps-backend.googleapis.com

---

### 3️⃣ Crear API Keys

Ve a: **APIs & Services > Credentials**

#### API Key para Backend (Sin Restricciones)

1. Click en "Create Credentials" > "API Key"
2. Se creará una API key
3. **Copia la API key inmediatamente**
4. Click en "Edit API key" (ícono de lápiz)
5. Nombre: `JoltCab Backend Key`
6. **Application restrictions:** None (para backend)
7. **API restrictions:** 
   - Restrict key
   - Selecciona las APIs habilitadas arriba
8. Click en "Save"

**Esta es la key que va en el backend (.env)**

#### API Keys para Apps Móviles (Con Restricciones)

**Para iOS:**
1. Crear otra API key
2. Nombre: `JoltCab iOS Key`
3. **Application restrictions:** iOS apps
4. Bundle ID: `com.joltcab.user` (o tu bundle ID)
5. **API restrictions:** Solo "Maps SDK for iOS"
6. Save

**Para Android:**
1. Crear otra API key
2. Nombre: `JoltCab Android Key`
3. **Application restrictions:** Android apps
4. Package name: `com.joltcab.user`
5. SHA-1: [Tu SHA-1 fingerprint]
6. **API restrictions:** Solo "Maps SDK for Android"
7. Save

**Obtener SHA-1 para Android:**
```bash
# Debug keystore
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

# Release keystore
keytool -list -v -keystore /path/to/your/release.keystore -alias your-key-alias
```

---

### 4️⃣ Habilitar Facturación

⚠️ **IMPORTANTE:** Google Maps requiere facturación habilitada.

1. Ve a: **Billing** en Google Cloud Console
2. Click en "Link a billing account"
3. Crea una cuenta de facturación o vincula una existente
4. Agrega método de pago (tarjeta de crédito)

**No te preocupes:**
- Google da **$200 USD gratis cada mes**
- Solo pagas si excedes ese límite
- Para una app pequeña/mediana, $200/mes es suficiente

**Costos aproximados:**
- Autocomplete: $2.83 por 1,000 requests
- Geocoding: $5.00 por 1,000 requests
- Directions: $5.00 por 1,000 requests
- Maps SDK: $7.00 por 1,000 loads

**Con $200 gratis puedes hacer:**
- ~70,000 autocomplete requests
- ~40,000 geocoding requests
- ~40,000 directions requests

---

### 5️⃣ Configurar API Key en el Backend

#### Opción A: Variables de Entorno (Producción)

**En Railway/Clever Cloud:**

1. Ve a tu proyecto en Railway/Clever Cloud
2. Ve a "Variables" o "Environment Variables"
3. Agrega:
   ```
   GOOGLE_MAPS_API_KEY=TU_API_KEY_AQUI
   ```
4. Redeploy la aplicación

**En Clever Cloud:**
```bash
clever env set GOOGLE_MAPS_API_KEY "TU_API_KEY_AQUI"
```

**En Railway:**
```bash
# Desde la interfaz web o CLI
railway variables set GOOGLE_MAPS_API_KEY=TU_API_KEY_AQUI
```

#### Opción B: Archivo .env (Desarrollo Local)

Crea o edita el archivo `.env`:

```bash
# En la raíz del proyecto
nano .env
```

Agrega:
```env
GOOGLE_MAPS_API_KEY=TU_API_KEY_AQUI
```

**⚠️ IMPORTANTE:** Nunca subas el archivo `.env` a GitHub. Ya está en `.gitignore`.

---

### 6️⃣ Verificar Configuración

#### Test Local:

```bash
# Verificar que la variable esté cargada
node -e "require('dotenv').config(); console.log('API Key:', process.env.GOOGLE_MAPS_API_KEY ? 'Configurada ✅' : 'NO configurada ❌');"
```

#### Test de Endpoint:

```bash
# Test de autocompletado
curl -X POST http://localhost:5001/maps/autocomplete \
  -H "Content-Type: application/json" \
  -d '{"input": "Times Square"}'
```

**Respuesta esperada:**
```json
{
  "success": true,
  "predictions": [...]
}
```

**Si sale error `REQUEST_DENIED`:**
- La API key no está configurada
- La API key no tiene Places API habilitada
- La facturación no está habilitada

---

### 7️⃣ Configurar API Keys en las Apps Móviles

**En app.json (Expo):**

```json
{
  "expo": {
    "ios": {
      "config": {
        "googleMapsApiKey": "TU_IOS_API_KEY_AQUI"
      }
    },
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "TU_ANDROID_API_KEY_AQUI"
        }
      }
    }
  }
}
```

**Rebuild después de cambiar:**
```bash
npx expo prebuild --clean
eas build --platform ios
eas build --platform android
```

---

## 🔒 Mejores Prácticas de Seguridad

### Para Backend:

✅ **SÍ hacer:**
- Usar API key sin restricciones de IP (backend puede cambiar de IP)
- Restringir a las APIs específicas que necesitas
- Rotar la key periódicamente
- Monitorear uso en Google Cloud Console

❌ **NO hacer:**
- Exponer la key en el código
- Subirla a GitHub
- Compartirla públicamente

### Para Apps Móviles:

✅ **SÍ hacer:**
- Restringir por Bundle ID (iOS) / Package name (Android)
- Agregar SHA-1 fingerprint (Android)
- Restringir solo a Maps SDK
- Usar keys diferentes para debug y release

❌ **NO hacer:**
- Usar la misma key del backend
- Dejar sin restricciones
- Habilitar APIs innecesarias

---

## 📊 Monitorear Uso

### Ver Métricas:

1. Ve a: https://console.cloud.google.com/apis/dashboard
2. Selecciona tu proyecto
3. Ve a "Metrics"
4. Filtra por API

### Configurar Alertas:

1. Ve a "Quotas"
2. Selecciona una API
3. Click en "Edit Quotas"
4. Configura límites y alertas

### Configurar Presupuesto:

1. Ve a "Billing" > "Budgets & alerts"
2. Click en "Create Budget"
3. Configura:
   - Budget amount: $50 (o lo que quieras)
   - Alert threshold: 50%, 90%, 100%
4. Recibirás emails cuando llegues a esos límites

---

## 🧪 Testing Completo

### 1. Test de Autocompletado:

```bash
curl -X POST https://joltcab.com/maps/autocomplete \
  -H "Content-Type: application/json" \
  -d '{
    "input": "Times Square",
    "language": "es"
  }'
```

### 2. Test de Geocoding:

```bash
curl -X POST https://joltcab.com/maps/geocode \
  -H "Content-Type: application/json" \
  -d '{
    "address": "Times Square, New York"
  }'
```

### 3. Test de Reverse Geocoding:

```bash
curl -X POST https://joltcab.com/maps/reverse-geocode \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 40.758896,
    "longitude": -73.985130
  }'
```

### 4. Test de Directions:

```bash
curl -X POST https://joltcab.com/maps/directions \
  -H "Content-Type: application/json" \
  -d '{
    "origin": {"latitude": 40.7128, "longitude": -74.0060},
    "destination": {"latitude": 40.758896, "longitude": -73.985130}
  }'
```

---

## 🐛 Troubleshooting

### Error: `REQUEST_DENIED`

**Causas posibles:**
1. API key no configurada
2. API key incorrecta
3. Places API no habilitada
4. Facturación no habilitada
5. Restricciones incorrectas

**Solución:**
```bash
# Verificar que la key esté configurada
echo $GOOGLE_MAPS_API_KEY

# Si está vacía, configurarla
export GOOGLE_MAPS_API_KEY="TU_KEY_AQUI"

# O en .env
echo "GOOGLE_MAPS_API_KEY=TU_KEY_AQUI" >> .env
```

### Error: `OVER_QUERY_LIMIT`

**Causa:** Excediste el límite de requests

**Solución:**
1. Verifica uso en Google Cloud Console
2. Aumenta el límite o presupuesto
3. Implementa cacheo en el backend
4. Optimiza requests de la app

### Error: `INVALID_REQUEST`

**Causa:** Parámetros incorrectos

**Solución:**
- Verifica que `input` no esté vacío
- Verifica formato de coordenadas
- Verifica que los campos requeridos estén presentes

---

## ✅ Checklist Final

### Google Cloud Console:
- [ ] Proyecto creado
- [ ] 6 APIs habilitadas (Maps, Places, Geocoding, Directions, Distance Matrix)
- [ ] API key para backend creada (sin restricciones de IP)
- [ ] API key para iOS creada (con restricción de Bundle ID)
- [ ] API key para Android creada (con restricción de Package + SHA-1)
- [ ] Facturación habilitada
- [ ] Presupuesto configurado ($50 recomendado)
- [ ] Alertas configuradas

### Backend:
- [ ] Variable `GOOGLE_MAPS_API_KEY` configurada en producción
- [ ] Variable configurada en `.env` para desarrollo
- [ ] Endpoints probados con curl
- [ ] Respuestas correctas (no `REQUEST_DENIED`)

### Apps Móviles:
- [ ] API keys configuradas en app.json
- [ ] Apps rebuildeadas después de cambios
- [ ] Mapa se renderiza correctamente
- [ ] Autocompletado funciona (usando backend)

---

## 📞 Soporte

Si después de seguir todos estos pasos aún tienes problemas:

1. Verifica los logs del backend
2. Verifica el dashboard de Google Cloud Console
3. Verifica que la facturación esté activa
4. Prueba con una API key nueva
5. Contacta soporte de Google Cloud

---

## 💰 Estimación de Costos

Para una app con **1,000 usuarios activos/mes**:

- Búsquedas de direcciones: ~10,000 requests = $28
- Geocoding: ~5,000 requests = $25
- Cálculo de rutas: ~3,000 requests = $15
- Renderizado de mapas: ~5,000 loads = $35

**Total estimado: ~$103/mes**

Con $200 gratis/mes, no pagarías nada hasta tener ~2,000 usuarios activos.

---

**¡Sigue esta guía paso a paso y todo funcionará!** ✅
