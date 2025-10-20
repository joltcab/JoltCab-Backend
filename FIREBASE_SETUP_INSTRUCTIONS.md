# 🔥 Configuración de Firebase para Google Sign In - JoltCab

## ✅ Checklist de Configuración

### Paso 1: Autorizar Dominio en Firebase Console ✅

1. Ve a: https://console.firebase.google.com/
2. Selecciona proyecto: **joltcab-9cdde**
3. Ve a: **Authentication** → **Settings** (⚙️) → **Authorized domains**
4. Click en **"Add domain"**
5. Agrega este dominio EXACTO (sin https://):
   ```
   35f97844-db8e-46c8-b84a-d250082be49a-00-2dsngqlf88872.worf.replit.dev
   ```
6. Click **"Add"**

**⚠️ IMPORTANTE:** 
- NO agregues `https://` al inicio
- NO agregues `*.replit.dev` (wildcards no funcionan)
- Copia y pega el dominio exacto de arriba

---

### Paso 2: Descargar Service Account Key 🔑

1. En Firebase Console, ve a: **⚙️ Project Settings** → **Service accounts**
2. Click en **"Generate new private key"**
3. Confirma y descarga el archivo JSON
4. El archivo se descargará como algo así: `joltcab-9cdde-firebase-adminsdk-xxxxx.json`

**📤 IMPORTANTE:** Necesitas subir este archivo a Replit

---

### Paso 3: Subir Service Account Key a Replit 📁

**Opción A - Subir vía UI de Replit:**
1. En Replit, ve al explorador de archivos (panel izquierdo)
2. Navega a: `config/firebase/`
3. Click derecho → **Upload file**
4. Selecciona el archivo JSON que descargaste
5. **RENÓMBRALO** a: `serviceAccountKey.json`

**Opción B - Crear archivo manualmente:**
1. En Replit, crea nuevo archivo: `config/firebase/serviceAccountKey.json`
2. Abre el archivo JSON descargado en tu computadora
3. Copia TODO el contenido
4. Pégalo en el archivo de Replit
5. Guarda (Ctrl+S o Cmd+S)

**El archivo debe quedar en:**
```
config/firebase/serviceAccountKey.json
```

---

### Paso 4: Reiniciar el Servidor 🔄

Una vez subido el archivo, el servidor se reiniciará automáticamente.

Verifica en la consola que aparezca:
```
✓ Firebase Admin SDK initialized successfully
```

---

### Paso 5: Primer Login con Google 🎯

1. Ve a la página de login del admin
2. Click en **"Sign in with Google"**
3. Selecciona tu cuenta de Google
4. **La primera vez te dará error de autorización** - ¡esto es normal!
5. Copia el **Firebase UID** que aparecerá en el error
6. Vuelve aquí para el último paso de configuración

---

## 🔍 Verificación Rápida

Cuando hayas completado los pasos 1, 2 y 3, **notifícame** y yo verificaré que todo esté configurado correctamente antes de que hagas el primer login.

---

## 🆘 Problemas Comunes

### ❌ "This domain is not authorized"
- Verifica que agregaste el dominio EXACTO sin https://
- Espera 1-2 minutos después de agregarlo

### ❌ "Firebase service account key not found"
- Verifica que el archivo esté en: `config/firebase/serviceAccountKey.json`
- Verifica que el nombre sea exactamente `serviceAccountKey.json`
- Verifica que sea un JSON válido

### ❌ "Invalid or expired token"
- Limpia el caché del navegador
- Intenta en ventana incógnito

---

## 📋 Resumen de lo que necesitas hacer AHORA:

1. ✅ **Firebase Console**: Agregar dominio `35f97844-db8e-46c8-b84a-d250082be49a-00-2dsngqlf88872.worf.replit.dev`
2. ✅ **Firebase Console**: Descargar service account key (JSON)
3. ✅ **Replit**: Subir el JSON como `config/firebase/serviceAccountKey.json`
4. ✅ **Notificarme**: Cuando termines, avísame para verificar

---

¿Listo para empezar? 🚀
