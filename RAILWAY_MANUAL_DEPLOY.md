# 🚂 Railway - Forzar Deployment Manual

## ⚠️ Problema
Railway no está detectando automáticamente los cambios del repositorio GitHub.

---

## ✅ Solución 1: Verificar Conexión GitHub

1. **Ir a Railway Dashboard**
   ```
   https://railway.app
   ```

2. **Seleccionar el proyecto JoltCab Backend**

3. **Ir a Settings → GitHub**
   - Verificar que esté conectado al repo: `joltcab/JoltCab-Backend`
   - Branch: `main`

4. **Si NO está conectado:**
   - Click en "Connect GitHub Repository"
   - Seleccionar `joltcab/JoltCab-Backend`
   - Branch: `main`
   - Guardar

---

## ✅ Solución 2: Forzar Deployment Manual

### Opción A: Desde Railway Dashboard

1. **Ir a tu proyecto en Railway**
   ```
   https://railway.app/project/[tu-project-id]
   ```

2. **Click en el servicio Backend**

3. **Click en "Deployments" (pestaña superior)**

4. **Click en "Deploy" → "Redeploy"**
   - O click en los 3 puntos (...) del último deployment
   - Seleccionar "Redeploy"

### Opción B: Trigger desde GitHub

1. **Hacer un cambio mínimo en el código**
   ```bash
   cd /Users/odgmusic/JoltCab_App/joltcab-backend
   echo "# Deploy trigger $(date)" >> FORCE_DEPLOY.md
   git add FORCE_DEPLOY.md
   git commit -m "trigger: Force Railway deployment"
   git push origin main
   ```

2. **Railway debería detectar el push automáticamente**

### Opción C: Railway CLI

1. **Instalar Railway CLI** (si no lo tienes)
   ```bash
   npm install -g @railway/cli
   ```

2. **Login**
   ```bash
   railway login
   ```

3. **Link al proyecto**
   ```bash
   cd /Users/odgmusic/JoltCab_App/joltcab-backend
   railway link
   ```

4. **Forzar deployment**
   ```bash
   railway up
   ```

---

## ✅ Solución 3: Verificar Variables de Entorno

Asegúrate de que Railway tenga todas las variables necesarias:

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://...
SESSION_SECRET=...
FIREBASE_PROJECT_ID=...
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=...
```

**Cómo verificar:**
1. Railway Dashboard → Tu proyecto → Settings → Variables
2. Verificar que todas las variables estén configuradas

---

## ✅ Solución 4: Verificar Logs de Railway

1. **Ir a Railway Dashboard**
2. **Click en tu servicio Backend**
3. **Click en "Logs" (pestaña superior)**
4. **Buscar errores:**
   - Errores de build
   - Errores de inicio
   - Problemas de conexión a MongoDB

---

## 🔍 Verificar que el Deployment Funcionó

### 1. Verificar URL del Backend
```bash
curl https://0ei9df5g.up.railway.app/api/v1/auth/me
```

**Respuesta esperada:**
- Status 401 (no autorizado) - CORRECTO (significa que el servidor está funcionando)
- NO debería haber error de CORS

### 2. Verificar desde el Frontend
1. Abrir: https://www.joltcab.com/admin
2. Abrir DevTools (F12) → Console
3. Intentar login
4. **NO debería aparecer error de CORS**

### 3. Verificar Headers CORS
```bash
curl -I -X OPTIONS \
  -H "Origin: https://www.joltcab.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization" \
  https://0ei9df5g.up.railway.app/api/v1/auth/login
```

**Debería incluir:**
```
Access-Control-Allow-Origin: https://www.joltcab.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH
Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept, Authorization, Content-Length
```

---

## 📝 Últimos Commits

```
e7373f7 - chore: Force Railway deployment - CORS fix critical
c863b47 - fix: Configurar CORS para permitir dominios de producción
b3900f7 - feat: Actualizar autenticación y scripts de admin
```

---

## 🆘 Si Nada Funciona

### Opción: Redesplegar desde Cero

1. **En Railway Dashboard:**
   - Settings → Danger Zone
   - "Remove Service"

2. **Crear nuevo servicio:**
   - New → GitHub Repo
   - Seleccionar `joltcab/JoltCab-Backend`
   - Branch: `main`

3. **Configurar variables de entorno nuevamente**

4. **Deploy automático**

---

## 📞 Contacto Railway Support

Si el problema persiste:
- Discord: https://discord.gg/railway
- Email: team@railway.app
- Docs: https://docs.railway.app

---

**Última actualización:** 29 de Octubre, 2025
