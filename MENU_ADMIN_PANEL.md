# 📋 MENÚ COMPLETO DEL PANEL DE ADMINISTRACIÓN - JOLTCAB

## Estructura del Menú del Dashboard Admin

---

## 1️⃣ DASHBOARD
**Ruta**: `/dashboard`  
**Icono**: `fa fa-bar-chart-o`

### Submenús:
- **Dashboard Principal**
  - Ruta: `/dashboard`
  - ID: `dashboard`
  - Icono: `fa fa-dashboard`
  - Descripción: Panel principal con estadísticas

- **Solicitudes de Hoy**
  - Ruta: `/today_requests`
  - ID: `today_requests`
  - Icono: `glyphicon glyphicon-send`
  - Descripción: Viajes solicitados hoy

- **Solicitudes Completadas**
  - Ruta: `/requests`
  - ID: `requests`
  - Icono: `fa fa-calendar`
  - Descripción: Historial de viajes completados

- **Solicitudes Programadas**
  - Ruta: `/schedules`
  - ID: `schedules`
  - Icono: `fa fa-calendar-o`
  - Descripción: Viajes programados para el futuro

- **Reseñas**
  - Ruta: `/reviews`
  - ID: `reviews`
  - Icono: `fa fa-thumbs-up`
  - Descripción: Calificaciones y comentarios

- **Razones de Cancelación**
  - Ruta: `/cancelation_reasons`
  - ID: `cancelation_reasons`
  - Icono: `fa fa-tasks`
  - Descripción: Motivos de cancelación de viajes

---

## 2️⃣ VISTA DE MAPA
**Ruta**: `/mapview`  
**Icono**: `fa fa-map-marker`  
**ID Menu**: `map_menu`

### Submenús:
- **Mapa de Conductores**
  - Ruta: `/mapview`
  - ID: `mapview`
  - Icono: `fa fa-map-marker`
  - Descripción: Vista en mapa de conductores en línea

- **Rastreo de Conductor**
  - Ruta: `/provider_track`
  - ID: `provider_track`
  - Icono: `fa fa-map-marker`
  - Descripción: Seguimiento de conductor específico

- **Todas las Ciudades**
  - Ruta: `/all_city`
  - ID: `all_city`
  - Icono: `fa fa-road`
  - Descripción: Mapa con todas las ciudades operativas

---

## 3️⃣ CONDUCTORES (PROVIDERS)
**Icono**: `fa fa-users`  
**ID Menu**: `provider_menu`

### Submenús:
- **Conductores en Línea**
  - Ruta: `/online_providers`
  - ID: `online_providers`
  - Icono: `fa fa-hand-o-right`
  - Descripción: Conductores actualmente disponibles

- **Conductores Aprobados**
  - Ruta: `/approved_providers`
  - ID: `approved_providers`
  - Icono: `fa fa-check`
  - Descripción: Conductores verificados y activos

- **Pendientes de Aprobación**
  - Ruta: `/pending_for_approvel`
  - ID: `pending_for_approvel`
  - Icono: `fa fa-exclamation-triangle`
  - Descripción: Conductores esperando verificación

---

## 4️⃣ USUARIOS
**Icono**: `fa fa-users`  
**ID Menu**: `user_menu`

### Submenús:
- **Usuarios Activos**
  - Ruta: `/users`
  - ID: `users`
  - Icono: `glyphicon glyphicon-user`
  - Descripción: Lista de usuarios registrados

- **Usuarios Bloqueados**
  - Ruta: `/declined_users`
  - ID: `declined_users`
  - Icono: `fa fa-meh-o`
  - Descripción: Usuarios bloqueados o rechazados

---

## 5️⃣ DESPACHADORES (DISPATCHERS)
**Icono**: `fa fa-user`  
**ID Menu**: `dispatcher_menu`

### Submenús:
- **Despachadores**
  - Ruta: `/dispatcher`
  - ID: `dispatcher`
  - Icono: `fa fa-user`
  - Descripción: Gestión de despachadores

---

## 6️⃣ CORPORATIVOS
**Icono**: `fa fa-user`  
**ID Menu**: `corporate_menu`

### Submenús:
- **Clientes Corporativos**
  - Ruta: `/corporate`
  - ID: `corporate`
  - Icono: `fa fa-user`
  - Descripción: Gestión de cuentas corporativas

---

## 7️⃣ HOTELES
**Icono**: `fa fa-user`  
**ID Menu**: `hotel_menu`

### Submenús:
- **Hoteles**
  - Ruta: `/hotel`
  - ID: `hotel`
  - Icono: `fa fa-user`
  - Descripción: Gestión de hoteles asociados

---

## 8️⃣ SOCIOS (PARTNERS)
**Icono**: `fa fa-users`  
**ID Menu**: `partner_menu`

### Submenús:
- **Socios**
  - Ruta: `/partners`
  - ID: `partners`
  - Icono: `fa fa-users`
  - Descripción: Gestión de socios/partners

---

## 9️⃣ TIPOS DE CIUDAD
**Icono**: `fa fa-dashboard`  
**ID Menu**: `type_menu`

### Submenús:
- **Tipos de Servicio**
  - Ruta: `/service_types`
  - ID: `service_types`
  - Icono: `fa fa-truck`
  - Descripción: Tipos de vehículos disponibles

- **Países**
  - Ruta: `/country`
  - ID: `country`
  - Icono: `fa fa-globe`
  - Descripción: Gestión de países

- **Ciudades**
  - Ruta: `/city`
  - ID: `city`
  - Icono: `fa fa-road`
  - Descripción: Gestión de ciudades

- **Tipos de Ciudad**
  - Ruta: `/city_type`
  - ID: `city_type`
  - Icono: `fa fa-tasks`
  - Descripción: Configuración de servicios por ciudad

---

## 🔟 PAGOS Y GANANCIAS
**Icono**: `fa fa-dollar`  
**ID Menu**: `trip_earning_menu`

### Submenús:
- **Ganancias por Viaje**
  - Ruta: `/trip_earning` (POST)
  - ID: `trip_earning`
  - Icono: `fa fa-dollar`
  - Descripción: Ganancias desglosadas por viaje
  - Método: POST con `type: admin`

- **Ganancias Diarias**
  - Ruta: `/daily_earning` (POST)
  - ID: `daily_earning`
  - Icono: `fa fa-dollar`
  - Descripción: Reporte de ganancias diarias
  - Método: POST con `type: admin`

- **Ganancias Semanales**
  - Ruta: `/weekly_earning` (POST)
  - ID: `weekly_earning`
  - Icono: `fa fa-dollar`
  - Descripción: Reporte de ganancias semanales
  - Método: POST con `type: admin`

- **Pagos Semanales Partners**
  - Ruta: `/admin_partner_weekly_earning` (POST)
  - ID: `admin_partner_weekly_earning`
  - Icono: `fa fa-dollar`
  - Descripción: Pagos semanales a partners
  - Método: POST con `type: admin`

- **Historial de Wallet**
  - Ruta: `/wallet_history` (POST)
  - ID: `wallet_history`
  - Icono: `fa fa-dollar`
  - Descripción: Movimientos de billetera
  - Método: POST con `type: admin`

- **Historial de Transacciones**
  - Ruta: `/transaction_history` (POST)
  - ID: `transaction_history`
  - Icono: `fa fa-dollar`
  - Descripción: Todas las transacciones del sistema
  - Método: POST con `type: admin`

---

## 1️⃣1️⃣ REPORTES
**Icono**: `fa fa-dollar`  
**ID Menu**: `report`

### Submenús:
- **Reporte de Referidos (Usuarios)**
  - Ruta: `/referral_report` (POST)
  - ID: `referral_report`
  - Icono: `fa fa-dollar`
  - Descripción: Estadísticas de referidos de usuarios

- **Reporte de Referidos (Conductores)**
  - Ruta: `/provider_referral_report` (POST)
  - ID: `provider_referral_report`
  - Icono: `fa fa-dollar`
  - Descripción: Estadísticas de referidos de conductores

---

## 1️⃣2️⃣ CONFIGURACIÓN
**Icono**: `fa fa-gears`  
**ID Menu**: `setting_menu`

### Submenús:
- **Idiomas**
  - Ruta: `/languages`
  - ID: `languages`
  - Icono: `fa fa-language`
  - Descripción: Gestión de idiomas del sistema

- **Configuración Básica**
  - Ruta: `/settings`
  - ID: `settings`
  - Icono: `fa fa-cog`
  - Descripción: Configuración general del sistema

- **Configuración de Instalación**
  - Ruta: `/installation_settings`
  - ID: `installation_settings`
  - Icono: `fa fa-list-ol`
  - Descripción: Configuración de instalación

- **Promociones**
  - Ruta: `/promotions`
  - ID: `promotions`
  - Icono: `glyphicon glyphicon-gift`
  - Descripción: Gestión de códigos promocionales

- **Documentos**
  - Ruta: `/documents`
  - ID: `documents`
  - Icono: `fa fa-files-o`
  - Descripción: Documentos requeridos por país

- **Plantilla de Email**
  - Ruta: `/email`
  - ID: `email`
  - Icono: `glyphicon glyphicon-envelope`
  - Descripción: Configuración de plantillas de correo

- **Plantilla de SMS**
  - Ruta: `/sms`
  - ID: `sms`
  - Icono: `glyphicon glyphicon-envelope`
  - Descripción: Configuración de plantillas de SMS

- **Lista de Administradores**
  - Ruta: `/admin_list`
  - ID: `admin_list`
  - Icono: `fa fa-user-md`
  - Descripción: Gestión de administradores

- **Términos y Privacidad**
  - Ruta: `/terms_and_privacy_setting`
  - ID: `terms_and_privacy_setting`
  - Icono: `fa fa-user-md`
  - Descripción: Configuración de términos y políticas

---

## 1️⃣3️⃣ NOTIFICACIONES MASIVAS
**Icono**: `glyphicon glyphicon-send`  
**ID Menu**: `send_mass_notification_menu`

### Submenús:
- **Enviar Notificación Masiva**
  - Ruta: `/send_mass_notification`
  - ID: `send_mass_notification`
  - Icono: `glyphicon glyphicon-envelope`
  - Descripción: Enviar notificaciones push masivas

---

## 🔝 BARRA SUPERIOR (Top Navigation)

### Elementos de la Barra:
1. **Minimizar Menú**
   - Icono: `fa fa-dedent`
   - Función: Colapsar/expandir sidebar

2. **Selector de Idioma**
   - ID: `languageId`
   - Opciones: English (más idiomas configurables)
   - Función: Cambiar idioma del panel

3. **Toggle Tema Oscuro/Claro**
   - ID: `theme-toggle`
   - Icono: `fa fa-moon-o` / `fa fa-sun-o`
   - Función: Cambiar entre tema claro y oscuro
   - Storage: `localStorage.getItem('admin-theme')`

4. **Notificaciones**
   - Ruta: `/notifications`
   - Icono: `fa fa-bell`
   - Badge: Contador de notificaciones no leídas
   - ID Badge: `notification-badge`

5. **Perfil**
   - Ruta: `/admin/profile`
   - Icono: `fa fa-user`
   - Función: Acceder al perfil del administrador

6. **Cerrar Sesión**
   - Ruta: `/sign_out`
   - Icono: `fa fa-power-off`
   - Función: Logout del sistema

---

## 📊 RESUMEN DE RUTAS

### Total de Secciones Principales: 13
### Total de Submenús: 45+

### Rutas por Categoría:

**Dashboard y Viajes**: 6 rutas
- `/dashboard`, `/today_requests`, `/requests`, `/schedules`, `/reviews`, `/cancelation_reasons`

**Mapas**: 3 rutas
- `/mapview`, `/provider_track`, `/all_city`

**Gestión de Usuarios**: 8 rutas
- `/online_providers`, `/approved_providers`, `/pending_for_approvel`
- `/users`, `/declined_users`
- `/dispatcher`, `/corporate`, `/hotel`, `/partners`

**Geografía y Tipos**: 4 rutas
- `/service_types`, `/country`, `/city`, `/city_type`

**Finanzas**: 6 rutas (POST)
- `/trip_earning`, `/daily_earning`, `/weekly_earning`
- `/admin_partner_weekly_earning`, `/wallet_history`, `/transaction_history`

**Reportes**: 2 rutas (POST)
- `/referral_report`, `/provider_referral_report`

**Configuración**: 9 rutas
- `/languages`, `/settings`, `/installation_settings`, `/promotions`
- `/documents`, `/email`, `/sms`, `/admin_list`, `/terms_and_privacy_setting`

**Notificaciones**: 1 ruta
- `/send_mass_notification`

**Top Bar**: 3 rutas
- `/notifications`, `/admin/profile`, `/sign_out`

---

## 🔐 CONTROL DE ACCESO

El sistema utiliza un array de URLs permitidas por rol:
```javascript
response.session_data.url_array
```

Cada administrador tiene permisos específicos que determinan qué menús puede ver.

### Verificación de Permisos:
- Si `type == 1`: Administrador con permisos limitados
- El sistema oculta menús no autorizados mediante:
  ```javascript
  if (response.session_data.url_array.indexOf('menu_id') == -1) {
      $('#menu_id').hide();
  }
  ```

---

## 🎨 CARACTERÍSTICAS ESPECIALES

### 1. Tema Oscuro/Claro
- Persistencia con `localStorage`
- Toggle dinámico sin recargar página
- Clase CSS: `dark-theme`

### 2. Notificaciones en Tiempo Real
- Socket.IO integrado
- Badge con contador
- Script: `/js/admin-notifications.js`

### 3. Multiidioma
- Cambio dinámico de idioma
- Recarga automática al cambiar
- Endpoint: `/change_language` (POST)

### 4. Navegación Activa
- Detección automática de ruta actual
- Clase `active` en menú correspondiente
- Título de página dinámico

---

**Última Actualización**: Octubre 2025  
**Versión**: 2.0.0
