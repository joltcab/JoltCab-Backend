# 🔍 Diagnóstico de Google Maps API

## 🎯 Endpoints de Diagnóstico Creados

He creado 3 endpoints para diagnosticar el problema con `web_app_google_key`:

---

## 1️⃣ Verificar Configuración

**Endpoint:** `GET /diagnostics/google-maps-config`

**Uso:**
```bash
curl https://joltcab.com/diagnostics/google-maps-config
```

**Qué muestra:**
- ✅ Si la variable de entorno está configurada
- ✅ Si AdminSettings existe en la BD
- ✅ Si `web_app_google_key` está configurado
- ✅ Preview de las keys (primeros 10 caracteres)
- ✅ De dónde viene la key final (admin_settings o environment)
- ✅ Estado de todas las Google keys

**Respuesta esperada:**
```json
{
  "success": true,
  "config": {
    "env_key_configured": false,
    "env_key_preview": null,
    "admin_settings_found": true,
    "web_app_google_key_configured": true,
    "web_app_google_key_preview": "AIzaSyAg_C...",
    "final_key_used": "AIzaSyAg_C...",
    "final_key_source": "admin_settings",
    "all_keys": {
      "android_user": true,
      "android_provider": true,
      "ios_user": true,
      "ios_provider": true,
      "web_app": true,
      "road_api": true
    }
  }
}
```

---

## 2️⃣ Probar Google Maps API

**Endpoint:** `GET /diagnostics/test-google-maps`

**Uso:**
```bash
curl https://joltcab.com/diagnostics/test-google-maps
```

**Qué hace:**
- ✅ Lee la API key desde AdminSettings
- ✅ Hace una llamada REAL a Google Maps API
- ✅ Prueba Places Autocomplete con "Times Square"
- ✅ Muestra el resultado

**Respuesta si funciona:**
```json
{
  "success": true,
  "test_result": {
    "api_key_used": "AIzaSyAg_C...",
    "api_key_source": "admin_settings",
    "google_response_status": "OK",
    "predictions_count": 5,
    "working": true,
    "error_message": null
  },
  "sample_predictions": [
    {
      "description": "Times Square, New York, NY, USA",
      "place_id": "ChIJ..."
    }
  ]
}
```

**Respuesta si NO funciona:**
```json
{
  "success": true,
  "test_result": {
    "api_key_used": "AIzaSyAg_C...",
    "api_key_source": "admin_settings",
    "google_response_status": "REQUEST_DENIED",
    "predictions_count": 0,
    "working": false,
    "error_message": "This API key is not authorized to use this service or API."
  }
}
```

---

## 3️⃣ Ver Todos los Settings

**Endpoint:** `GET /diagnostics/admin-settings`

**Uso:**
```bash
curl https://joltcab.com/diagnostics/admin-settings
```

**Qué muestra:**
- ✅ Todos los campos de AdminSettings
- ✅ Preview de campos sensibles (keys, secrets, passwords)
- ✅ Valores completos de campos no sensibles

**Respuesta:**
```json
{
  "success": true,
  "settings": {
    "_id": "...",
    "android_user_app_google_key": "AIzaSyAg_C...",
    "android_provider_app_google_key": "AIzaSyAg_C...",
    "ios_user_app_google_key": "AIzaSyAg_C...",
    "ios_provider_app_google_key": "AIzaSyAg_C...",
    "web_app_google_key": "AIzaSyAg_C...",
    "road_api_google_key": "AIzaSyAg_C...",
    "countryname": "United States",
    "currency": "USD",
    ...
  },
  "fields_count": 150
}
```

---

## 🧪 Cómo Usar para Diagnosticar

### Paso 1: Verificar Configuración

```bash
curl https://joltcab.com/diagnostics/google-maps-config
```

**Busca:**
- `"admin_settings_found": true` ✅
- `"web_app_google_key_configured": true` ✅
- `"final_key_source": "admin_settings"` ✅

**Si alguno es `false`:**
- AdminSettings no existe en la BD
- O `web_app_google_key` está vacío

### Paso 2: Probar la API

```bash
curl https://joltcab.com/diagnostics/test-google-maps
```

**Busca:**
- `"google_response_status": "OK"` ✅
- `"working": true` ✅
- `"predictions_count": > 0` ✅

**Si es `"REQUEST_DENIED"`:**
- La API key no tiene Places API habilitada
- O la API key no es válida
- O billing no está habilitado

### Paso 3: Ver Todos los Settings

```bash
curl https://joltcab.com/diagnostics/admin-settings
```

**Verifica:**
- Que `web_app_google_key` tenga un valor
- Que no esté vacío o null
- Que sea una key válida (empieza con `AIza`)

---

## 🔍 Posibles Problemas y Soluciones

### Problema 1: `admin_settings_found: false`

**Causa:** No hay registro en la tabla `admin_settings`

**Solución:**
1. Ir al Admin Panel
2. Ve a "Installation Settings"
3. Guardar la configuración (aunque no cambies nada)
4. Esto creará el registro

### Problema 2: `web_app_google_key_configured: false`

**Causa:** El campo está vacío en la BD

**Solución:**
1. Ir al Admin Panel > Installation Settings
2. Buscar "Web App Google Key" o "Google Maps API Key"
3. Pegar tu API key
4. Guardar

### Problema 3: `final_key_source: "environment"`

**Causa:** No encuentra la key en AdminSettings, usa variable de entorno

**Solución:**
- Configurar `web_app_google_key` en Admin Panel
- O configurar `GOOGLE_MAPS_API_KEY` en variables de entorno

### Problema 4: `google_response_status: "REQUEST_DENIED"`

**Causa:** La API key no tiene permisos

**Solución:**
1. Ve a Google Cloud Console
2. Habilita Places API
3. Verifica que billing esté activo
4. Verifica restricciones de la API key

---

## 📊 Interpretación de Resultados

### ✅ TODO BIEN:
```json
{
  "admin_settings_found": true,
  "web_app_google_key_configured": true,
  "final_key_source": "admin_settings",
  "google_response_status": "OK",
  "working": true
}
```

### ⚠️ KEY NO CONFIGURADA:
```json
{
  "admin_settings_found": true,
  "web_app_google_key_configured": false,
  "final_key_source": "none"
}
```
**Acción:** Configurar en Admin Panel

### ⚠️ KEY CONFIGURADA PERO NO FUNCIONA:
```json
{
  "web_app_google_key_configured": true,
  "google_response_status": "REQUEST_DENIED",
  "working": false
}
```
**Acción:** Verificar permisos en Google Cloud Console

### ❌ ADMIN SETTINGS NO EXISTE:
```json
{
  "admin_settings_found": false
}
```
**Acción:** Crear registro desde Admin Panel

---

## 🔧 Comandos Rápidos

### Test Completo:
```bash
# 1. Ver configuración
curl https://joltcab.com/diagnostics/google-maps-config | jq

# 2. Probar API
curl https://joltcab.com/diagnostics/test-google-maps | jq

# 3. Ver settings
curl https://joltcab.com/diagnostics/admin-settings | jq
```

### Ver solo el status:
```bash
curl -s https://joltcab.com/diagnostics/test-google-maps | jq '.test_result.working'
```

### Ver la key que se está usando:
```bash
curl -s https://joltcab.com/diagnostics/google-maps-config | jq '.config.final_key_source'
```

---

## 📝 Logs del Servidor

Los endpoints también escriben logs en la consola del servidor:

```
🔍 Checking Google Maps configuration...
ENV Key: NOT SET
AdminSettings found: true
web_app_google_key: AIzaSyAg_C...
All Google keys in settings:
- android_user_app_google_key: true
- android_provider_app_google_key: true
- ios_user_app_google_key: true
- ios_provider_app_google_key: true
- web_app_google_key: true
- road_api_google_key: true
```

---

## 🎯 Próximos Pasos

1. **Ejecuta los 3 endpoints** para ver el estado actual
2. **Identifica el problema** según los resultados
3. **Aplica la solución** correspondiente
4. **Vuelve a probar** para verificar

---

**Una vez que sepamos qué está pasando, podemos arreglarlo!** 🚀
