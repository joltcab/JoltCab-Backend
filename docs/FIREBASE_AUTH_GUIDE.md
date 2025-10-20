# Firebase Authentication Guide - JoltCab Admin Panel

## 📋 Tabla de Contenidos

1. [Características](#características)
2. [Configuración Inicial](#configuración-inicial)
3. [Gestión de Administradores](#gestión-de-administradores)
4. [Roles y Permisos](#roles-y-permisos)
5. [Autenticación de Dos Factores (2FA)](#autenticación-de-dos-factores-2fa)
6. [Uso en el Código](#uso-en-el-código)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Características

- ✅ Login con Google usando Firebase Authentication
- ✅ Múltiples administradores con diferentes roles
- ✅ Sistema de permisos granular
- ✅ Autenticación de dos factores (2FA)
- ✅ Logout completo con limpieza de sesión
- ✅ Compatible con el sistema de sesiones existente
- ✅ Logging de acciones sensibles

---

## 🚀 Configuración Inicial

### 1. Configurar Firebase Admin SDK

El Service Account Key ya está configurado en:
```
config/firebase/serviceAccountKey.json
```

### 2. Configurar Google Cloud Console

1. Ve a: https://console.cloud.google.com/apis/credentials?project=joltcab-9cdde
2. Edita el OAuth 2.0 Client ID
3. Agrega las URIs autorizadas:

**Authorized JavaScript origins:**
```
https://joltcab.net
https://joltcab-9cdde.firebaseapp.com
```

**Authorized redirect URIs:**
```
https://joltcab.net
https://joltcab-9cdde.firebaseapp.com/__/auth/handler
```

### 3. Agregar el Primer Administrador

```bash
node scripts/manage-firebase-admins.js add <FIREBASE_UID> <EMAIL> super_admin
```

Para obtener tu Firebase UID:
1. Intenta hacer login con Google
2. Revisa los logs del servidor: `pm2 logs joltcab-api`
3. Busca tu UID en el mensaje de error

---

## 👥 Gestión de Administradores

### Agregar un Administrador

```bash
# Super Admin (todos los permisos)
node scripts/manage-firebase-admins.js add <UID> admin@example.com super_admin

# Admin regular (sin acceso a settings ni payments)
node scripts/manage-firebase-admins.js add <UID> admin@example.com admin

# Moderador (permisos limitados)
node scripts/manage-firebase-admins.js add <UID> moderator@example.com moderator
```

### Listar Administradores

```bash
node scripts/manage-firebase-admins.js list
```

### Eliminar un Administrador

```bash
node scripts/manage-firebase-admins.js remove <UID>
```

### Actualizar Permisos

```bash
# Dar acceso a settings
node scripts/manage-firebase-admins.js update-permissions <UID> settings true

# Quitar acceso a payments
node scripts/manage-firebase-admins.js update-permissions <UID> payments false
```

---

## 🔐 Roles y Permisos

### Roles Disponibles

#### Super Admin
- **Descripción**: Acceso completo a todo el sistema
- **Permisos**: Todos
- **Uso**: Propietarios y administradores principales

#### Admin
- **Descripción**: Acceso a operaciones diarias
- **Permisos**:
  - ✅ Dashboard
  - ✅ Users
  - ✅ Providers
  - ✅ Trips
  - ✅ Reports
  - ❌ Settings
  - ❌ Payments

#### Moderator
- **Descripción**: Acceso limitado para soporte
- **Permisos**:
  - ✅ Dashboard
  - ✅ Users
  - ✅ Trips
  - ✅ Reports
  - ❌ Providers
  - ❌ Settings
  - ❌ Payments

### Permisos Disponibles

| Permiso | Descripción |
|---------|-------------|
| `dashboard` | Ver dashboard principal |
| `users` | Gestionar usuarios |
| `providers` | Gestionar proveedores/drivers |
| `trips` | Ver y gestionar viajes |
| `settings` | Modificar configuración del sistema |
| `reports` | Ver reportes y estadísticas |
| `payments` | Gestionar pagos y transacciones |

---

## 🔒 Autenticación de Dos Factores (2FA)

### Habilitar 2FA para un Administrador

```bash
node scripts/manage-firebase-admins.js enable-2fa <UID>
```

Este comando:
1. Genera un secret único
2. Muestra un QR code para escanear
3. Proporciona el secret manual

### Configurar en la App de Autenticación

1. Abre Google Authenticator, Authy, o similar
2. Escanea el QR code mostrado
3. O ingresa el secret manualmente
4. Guarda el código de 6 dígitos

### Usar 2FA al Iniciar Sesión

Después de hacer login con Google, se solicitará el código de 6 dígitos de la app de autenticación.

---

## 💻 Uso en el Código

### Proteger Rutas con Permisos

```javascript
const { checkPermission, checkRole } = require('./middleware/check-permission');

// Requiere permiso específico
app.route('/admin/settings')
   .get(checkPermission('settings'), settingsController.index);

// Requiere uno de varios permisos
app.route('/admin/reports')
   .get(checkAnyPermission('reports', 'dashboard'), reportsController.index);

// Requiere rol específico
app.route('/admin/system')
   .get(checkRole('super_admin'), systemController.index);
```

### Verificar Permisos en el Frontend

```javascript
// Verificar si el usuario tiene un permiso
$.ajax({
    type: 'POST',
    url: '/admin/auth/check-permission',
    data: JSON.stringify({ permission: 'settings' }),
    contentType: 'application/json',
    success: function(response) {
        if (response.hasPermission) {
            // Mostrar botón de settings
            $('#settings-btn').show();
        }
    }
});
```

### Logout Completo

```javascript
// En el frontend
async function logout() {
    try {
        // 1. Llamar al endpoint de logout
        await fetch('/admin/auth/logout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        // 2. Limpiar localStorage
        localStorage.removeItem('firebaseToken');
        localStorage.removeItem('adminUser');
        
        // 3. Sign out de Firebase
        if (firebase.auth) {
            await firebase.auth().signOut();
        }
        
        // 4. Redirigir
        window.location.href = '/admin';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/admin';
    }
}
```

O simplemente:
```javascript
// Usar la función global
window.adminLogout();
```

---

## 🐛 Troubleshooting

### Error: "redirect_uri_mismatch"

**Causa**: Las URIs no están configuradas en Google Cloud Console.

**Solución**:
1. Ve a Google Cloud Console
2. Edita el OAuth Client ID
3. Agrega las URIs correctas (ver sección Configuración Inicial)
4. Espera 5-10 minutos

### Error: "Admin UID not configured"

**Causa**: No hay administradores configurados en el sistema.

**Solución**:
```bash
# Obtén tu UID de los logs
pm2 logs joltcab-api

# Agrégalo como admin
node scripts/manage-firebase-admins.js add <TU_UID> <TU_EMAIL> super_admin
```

### Error: "Permission denied"

**Causa**: El usuario no tiene el permiso requerido.

**Solución**:
```bash
# Ver permisos actuales
node scripts/manage-firebase-admins.js list

# Actualizar permisos
node scripts/manage-firebase-admins.js update-permissions <UID> <PERMISO> true
```

### El Dashboard Redirige al Login

**Causa**: La sesión no se está creando correctamente.

**Solución**:
1. Verifica que el código esté actualizado: `git pull origin main`
2. Reinicia el servidor: `pm2 restart joltcab-api`
3. Limpia la caché del navegador
4. Intenta login de nuevo

### Firebase No Inicializa

**Causa**: Falta el serviceAccountKey.json

**Solución**:
1. Descarga el Service Account Key de Firebase Console
2. Guárdalo en: `config/firebase/serviceAccountKey.json`
3. Reinicia: `pm2 restart joltcab-api`

---

## 📞 Soporte

Para más ayuda:
- Revisa los logs: `pm2 logs joltcab-api`
- Verifica la configuración: `node scripts/manage-firebase-admins.js list`
- Consulta la documentación de Firebase: https://firebase.google.com/docs/auth

---

## 🔄 Migración desde el Sistema Legacy

Si tienes un `admin_firebase_uid` configurado en el sistema antiguo:

1. El sistema migrará automáticamente al nuevo sistema en el primer login
2. El admin legacy se convertirá en `super_admin`
3. Puedes agregar más admins con el script `manage-firebase-admins.js`

---

**Última actualización**: Octubre 2025
**Versión**: 1.0.0
