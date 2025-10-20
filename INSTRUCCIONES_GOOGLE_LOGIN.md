# 🔐 Configuración de Google Login - JoltCab Admin

## ¿Qué error estás viendo?

Si ves el error `popup-closed-by-user`, puede ser por:

1. **Cerraste el popup antes de completar el login** ✋
   - Solución: Intenta de nuevo y completa el proceso

2. **Falta configurar el Firebase Service Account Key** 🔑
   - Solución: Sigue los pasos abajo

3. **No has configurado tu UID como admin** 👤
   - Solución: Usa el script de configuración

---

## 📋 Pasos para Configurar Google Login

### Paso 1: Descargar Firebase Service Account Key

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona el proyecto: **joltcab-9cdde**
3. Click en ⚙️ → **Project settings**
4. Pestaña **Service accounts**
5. Click **Generate new private key**
6. Guarda el archivo como: `serviceAccountKey.json`
7. Colócalo en: `/Users/odgmusic/Project_JoltCab/backend/config/firebase/serviceAccountKey.json`

### Paso 2: Obtener tu Firebase UID

1. Abre la página de login del admin
2. Abre la consola del navegador (F12 o Cmd+Option+I)
3. Click en "Sign in with Google"
4. Completa el login de Google
5. En la consola verás tu UID

**O simplemente intenta loguearte y el sistema te mostrará tu UID en el error.**

### Paso 3: Configurar tu UID como Admin

Ejecuta este comando (reemplaza `TU_UID` con el UID que obtuviste):

```bash
cd /Users/odgmusic/Project_JoltCab/backend
node scripts/setup-admin-uid.js TU_UID_AQUI
```

Ejemplo:
```bash
node scripts/setup-admin-uid.js abc123xyz456def789
```

### Paso 4: Reiniciar el Servidor

```bash
pm2 restart all
```

### Paso 5: Probar el Login

1. Ve a la página de login del admin
2. Click en "Sign in with Google"
3. Selecciona tu cuenta de Google
4. ¡Deberías entrar al dashboard!

---

## 🔍 Diagnóstico de Errores

### Error: "popup-closed-by-user"
- **Causa**: Cerraste el popup de Google
- **Solución**: Intenta de nuevo y NO cierres el popup

### Error: "Firebase Admin SDK not configured"
- **Causa**: Falta el archivo `serviceAccountKey.json`
- **Solución**: Completa el Paso 1

### Error: "Admin UID not configured"
- **Causa**: No has configurado tu UID en la base de datos
- **Solución**: Completa el Paso 3
- **Nota**: El error te mostrará tu UID y el comando exacto a ejecutar

### Error: "Unauthorized: Not an admin user"
- **Causa**: Tu UID no coincide con el configurado
- **Solución**: Verifica que usaste el UID correcto en el Paso 3

---

## 🛠️ Verificación

Para verificar que todo está configurado:

```bash
# Ver logs del servidor
pm2 logs server --lines 50

# Deberías ver:
# ✓ Firebase Admin SDK initialized successfully
```

---

## 📝 Notas Importantes

1. **Seguridad**: El archivo `serviceAccountKey.json` NO se sube a git (está en .gitignore)
2. **Solo un admin**: Por ahora solo puedes configurar un UID como admin
3. **Dominio autorizado**: Asegúrate que tu dominio esté autorizado en Firebase Console
4. **Consola del navegador**: Toda la información útil aparece en la consola

---

## 🆘 ¿Necesitas Ayuda?

Si ves el error en la consola del navegador:

```
═══════════════════════════════════════════════════════
📋 CONFIGURACIÓN REQUERIDA
═══════════════════════════════════════════════════════
Tu Firebase UID: abc123xyz...
Tu Email: tu-email@gmail.com

Para configurar este usuario como admin, ejecuta:

  cd /Users/odgmusic/Project_JoltCab/backend
  node scripts/setup-admin-uid.js abc123xyz...

═══════════════════════════════════════════════════════
```

**Simplemente copia y pega el comando que aparece.**

---

## ✅ Checklist Rápido

- [ ] Descargué `serviceAccountKey.json` de Firebase
- [ ] Lo coloqué en `config/firebase/serviceAccountKey.json`
- [ ] Intenté logearme para obtener mi UID
- [ ] Ejecuté `node scripts/setup-admin-uid.js MI_UID`
- [ ] Reinicié el servidor con `pm2 restart all`
- [ ] Probé el login de nuevo

---

## 🎯 Próximos Pasos

Una vez que el Google Login funcione:

1. ✅ Google Login Admin - **COMPLETADO**
2. ⏳ Google Login para usuarios (app móvil)
3. ⏳ Two-Factor Authentication (2FA)
4. ⏳ Recuperación de contraseña mejorada
