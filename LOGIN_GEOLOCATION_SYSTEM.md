# Sistema de Login con Geo-Detección

## 📍 Descripción General

El sistema de login ahora soporta **email O teléfono** para todos los usuarios (riders y drivers), con validación inteligente de ubicación para mayor seguridad.

## 🔒 Seguridad con Geo-Detección

### Cómo Funciona

1. **Login con Email**: Funciona normalmente, sin validación de ubicación
2. **Login con Teléfono**: 
   - Detecta automáticamente el país del usuario por IP
   - Verifica que exista servicio en ese país
   - Busca la cuenta con teléfono + código de país detectado
   - Si la ubicación no es reconocida → Rechaza el login (protección anti-VPN)

### Flujos Soportados

#### ✅ Caso 1: Usuario en USA con teléfono USA
```
Usuario ingresa: 5551234567 (o +1 555-123-4567, o (555) 123-4567)
Sistema normaliza: 5551234567 (elimina espacios, guiones, paréntesis, +)
IP detectada: USA (código +1)
Sistema busca: phone="5551234567" + country_phone_code="+1"
Resultado: ✅ Login exitoso
```

#### ✅ Caso 2: Usuario en México con teléfono México
```
Usuario ingresa: 5551234567
IP detectada: México (código +52)
Sistema busca: phone="5551234567" + country_phone_code="+52"
Resultado: ✅ Login exitoso
```

#### ❌ Caso 3: Usuario con VPN (ubicación desconocida)
```
Usuario ingresa: 5551234567
IP detectada: Sin país reconocido
Sistema: Rechaza el login
Mensaje: "Unable to verify your location. Please use email to login or disable VPN."
```

#### ❌ Caso 4: Servicio no disponible en el país
```
Usuario ingresa: 5551234567
IP detectada: Francia
Sistema: Verifica si hay servicio en Francia → No existe
Mensaje: "Service not available in your location. Please use email to login."
```

## 🛠️ Implementación Técnica

### Archivo: `app/helpers/geolocation.js`

```javascript
// Detecta país por IP usando ipapi.co (gratuito)
const getCountryFromIP = (ip) => { ... }

// Obtiene código de país desde la base de datos
const getCountryPhoneCode = async (countryCode) => { ... }
```

### Controladores Actualizados

- **`app/user_controllers/user.js`**: Login de usuarios (AJAX)
- **`app/provider_controllers/provider.js`**: Login de drivers (POST tradicional)

### Lógica de Validación

1. Normalizar el input: Eliminar espacios, guiones, paréntesis y símbolo +
2. Detectar si es teléfono o email: `/^\d+$/` sobre el valor normalizado
3. Si es teléfono:
   - Obtener IP del usuario
   - Consultar país por IP (ipapi.co)
   - Verificar que el país esté en la base de datos
   - Buscar usuario con `phone (normalizado) + country_phone_code`
4. Si es email:
   - Buscar por email directamente

### Formatos de Teléfono Aceptados

El sistema normaliza automáticamente estos formatos:
- `5551234567` (solo números)
- `+1 555-123-4567` (con código de país y guiones)
- `(555) 123-4567` (con paréntesis)
- `555 123 4567` (con espacios)
- `+15551234567` (código de país sin espacios)

Todos se convierten internamente a: `5551234567` (solo dígitos)

## 📊 Servicio de Geolocalización

**Proveedor**: ipapi.co (gratuito)
- Límite: 30,000 requests/mes
- No requiere API key
- Endpoint: `https://ipapi.co/{ip}/json/`

**IPs Locales**: Se mapean automáticamente a USA para desarrollo

## 🎯 Beneficios

1. **Seguridad Mejorada**: Previene acceso no autorizado con VPN
2. **UX Simplificada**: Usuario solo ingresa teléfono (sin seleccionar país)
3. **Auto-Detección**: El sistema identifica el país automáticamente
4. **Fallback Seguro**: Si hay dudas, pide usar email

## ⚠️ Limitaciones

- Requiere conexión a internet para consultar ipapi.co
- VPNs bloquean el login por teléfono (por diseño de seguridad)
- Usuarios que viajan deben usar email para login
