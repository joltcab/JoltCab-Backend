# 🔐 Social Login Setup Guide

## ✅ Implementación Completa

JoltCab ahora soporta **3 métodos de login social**:
- ✅ **Google Sign In** (Firebase Auth)
- ✅ **Facebook Login**
- ✅ **Apple Sign In**

---

## 📋 Configuración Requerida

### 1. Google Sign In (Firebase)

**Ya configurado ✅**

Firebase está configurado en `/config/firebase.js`. Solo necesitas:

1. Verificar que las credenciales de Firebase estén en el `.env`:
   ```bash
   FIREBASE_PROJECT_ID=joltcab-9cdde
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...@joltcab-9cdde.iam.gserviceaccount.com
   ```

2. En la base de datos, asegúrate de que `settings` tenga:
   ```javascript
   firebase_apiKey: "..."
   firebase_authDomain: "joltcab-9cdde.firebaseapp.com"
   firebase_projectId: "joltcab-9cdde"
   firebase_storageBucket: "joltcab-9cdde.appspot.com"
   firebase_messagingSenderId: "..."
   ```

### 2. Facebook Login

**Configuración:**

1. **Crear Facebook App** (si no existe):
   - Ir a: https://developers.facebook.com/apps/
   - Crear nueva app → Tipo: "Consumer"
   - Agregar producto: "Facebook Login"

2. **Configurar Facebook Login:**
   - Valid OAuth Redirect URIs:
     ```
     https://tudominio.com/
     https://tudominio.com/create_trip
     http://localhost:3000/ (para desarrollo)
     ```

3. **Obtener App ID:**
   - Dashboard → Settings → Basic
   - Copiar "App ID"

4. **Agregar a la base de datos:**
   ```javascript
   db.settings.updateOne(
     {},
     { $set: { facebook_user_app_id: "TU_APP_ID_AQUI" } }
   )
   ```

   O en el código (`config/constant.js` o similar):
   ```javascript
   constant_json.facebook_user_app_id = "TU_APP_ID_AQUI"
   ```

### 3. Apple Sign In

**Configuración (Más compleja):**

#### Paso 1: Apple Developer Account
1. Ir a: https://developer.apple.com/account/
2. Necesitas una cuenta de desarrollador pagada ($99/año)

#### Paso 2: Crear Service ID
1. Certificates, Identifiers & Profiles → Identifiers
2. Click "+" → Seleccionar "Services IDs"
3. Description: "JoltCab Web Login"
4. Identifier: `com.joltcab.web` (o tu dominio)
5. Click "Continue" → "Register"

#### Paso 3: Configurar Service ID
1. Seleccionar el Service ID creado
2. Habilitar "Sign In with Apple"
3. Click "Configure"
4. **Primary App ID**: Seleccionar tu App ID principal
5. **Domains and Subdomains**:
   ```
   tudominio.com
   ```
6. **Return URLs**:
   ```
   https://tudominio.com/apple-callback
   ```
7. Click "Save" → "Continue" → "Register"

#### Paso 4: Crear Private Key
1. Keys → Click "+"
2. Key Name: "JoltCab Apple Sign In Key"
3. Habilitar "Sign In with Apple"
4. Click "Configure" → Seleccionar tu Primary App ID
5. Click "Save" → "Continue" → "Register"
6. **Descargar el archivo `.p8`** (solo se puede descargar una vez)
7. Guardar el **Key ID** (10 caracteres)

#### Paso 5: Configurar en JoltCab

**Opción A: Variables de entorno (Recomendado)**
```bash
APPLE_CLIENT_ID=com.joltcab.web
APPLE_TEAM_ID=TU_TEAM_ID_10_CHARS
APPLE_KEY_ID=TU_KEY_ID_10_CHARS
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
```

**Opción B: Base de datos**
```javascript
db.settings.updateOne(
  {},
  { $set: { 
    apple_client_id: "com.joltcab.web",
    apple_team_id: "TU_TEAM_ID",
    apple_key_id: "TU_KEY_ID"
  }}
)
```

Y en `config/constant.js`:
```javascript
constant_json.apple_client_id = "com.joltcab.web"
```

---

## 🚀 Uso

### Página de Login Moderna

Acceder a: `/login-modern`

Esta página incluye:
- ✅ Botones de Google, Facebook y Apple
- ✅ Formulario tradicional email/password
- ✅ Diseño moderno estilo Uber
- ✅ Responsive

### Integrar en tu Landing Page

```html
<!-- Agregar scripts -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js"></script>
<script src="https://connect.facebook.net/en_US/sdk.js"></script>
<script src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js"></script>
<script src="/js/social-login.js"></script>

<!-- Inicializar Firebase -->
<script>
firebase.initializeApp({
    apiKey: "<%= setting_data.firebase_apiKey %>",
    authDomain: "<%= setting_data.firebase_authDomain %>",
    projectId: "<%= setting_data.firebase_projectId %>"
});
</script>

<!-- Inicializar Facebook -->
<script>
window.fbAsyncInit = function() {
    FB.init({
        appId: '<%= constant_json.facebook_user_app_id %>',
        version: 'v18.0'
    });
};
</script>

<!-- Inicializar Apple -->
<script>
AppleID.auth.init({
    clientId: '<%= constant_json.apple_client_id %>',
    scope: 'name email',
    redirectURI: window.location.origin + '/apple-callback',
    usePopup: true
});
</script>

<!-- Botones -->
<button onclick="googleSignIn()">Sign in with Google</button>
<button onclick="facebookLogin()">Sign in with Facebook</button>
<button onclick="appleSignIn()">Sign in with Apple</button>
```

---

## 🔒 Seguridad

### Tokens Verificados en Backend

**Google:**
- Token verificado con Firebase Admin SDK
- `admin.auth().verifyIdToken()`
- Extrae: email, uid, nombre

**Facebook:**
- Token verificado con Facebook Graph API
- Obtiene: id, email, nombre

**Apple:**
- JWT verificado con claves públicas de Apple
- JWKS endpoint: `https://appleid.apple.com/auth/keys`
- Verifica: issuer, audience, signature
- Extrae: sub (user id), email

### Flujo Seguro

```
1. Frontend → Obtiene token del proveedor
2. Frontend → Envía token a backend
3. Backend → Verifica token con proveedor
4. Backend → Extrae datos verificados
5. Backend → Crea/actualiza usuario
6. Backend → Crea sesión
7. Backend → Responde con éxito
8. Frontend → Redirect a dashboard
```

**Nunca se confía en datos del frontend sin verificación.**

---

## 🧪 Testing

### Google Sign In
1. Abrir `/login-modern`
2. Click "Continue with Google"
3. Seleccionar cuenta de Google
4. Debería redirigir a `/create_trip`

### Facebook Login
1. Abrir `/login-modern`
2. Click "Continue with Facebook"
3. Autorizar app
4. Debería redirigir a `/create_trip`

### Apple Sign In
1. Abrir `/login-modern`
2. Click "Continue with Apple"
3. Usar Apple ID
4. Debería redirigir a `/create_trip`

### Verificar en Base de Datos
```javascript
db.users.findOne({ login_by: "google" })
db.users.findOne({ login_by: "facebook" })
db.users.findOne({ login_by: "apple" })
```

---

## 🐛 Troubleshooting

### Google: "Invalid token"
- Verificar que Firebase esté configurado correctamente
- Verificar que `firebase_apiKey` esté en settings
- Revisar logs: `console.log` en backend

### Facebook: "App not configured"
- Verificar que `facebook_user_app_id` esté configurado
- Verificar que el dominio esté en "Valid OAuth Redirect URIs"
- Verificar que la app esté en modo "Live" (no Development)

### Apple: "Invalid client"
- Verificar que `apple_client_id` coincida con el Service ID
- Verificar que el dominio esté configurado en Apple Developer
- Verificar que la Return URL sea correcta
- Apple Sign In solo funciona en HTTPS (excepto localhost)

### Error: "jwks-rsa not found"
- Ejecutar: `npm install jsonwebtoken jwks-rsa`

---

## 📝 Notas Importantes

1. **Apple Sign In requiere HTTPS** en producción
2. **Facebook requiere dominio verificado** para modo Live
3. **Google funciona en localhost** sin problemas
4. **Tokens expiran** - el backend los verifica en cada login
5. **Nombres de Apple** - Solo disponibles en el primer login

---

## ✅ Checklist de Configuración

- [ ] Firebase configurado (Google)
- [ ] Facebook App ID configurado
- [ ] Apple Service ID creado
- [ ] Apple Private Key descargada
- [ ] Dominios configurados en Apple Developer
- [ ] Return URLs configuradas
- [ ] Variables de entorno configuradas
- [ ] Dependencias instaladas (`npm install`)
- [ ] Probado en desarrollo
- [ ] Probado en producción

---

## 🎯 Próximos Pasos

1. **Configurar Apple Sign In** (si aún no está)
2. **Probar en producción** con HTTPS
3. **Agregar botones** a la landing page principal
4. **Monitorear logs** para errores
5. **Agregar analytics** para tracking de conversión

---

## 📞 Soporte

Si tienes problemas:
1. Revisar logs del backend
2. Revisar consola del navegador
3. Verificar configuración en providers
4. Contactar al equipo de desarrollo
