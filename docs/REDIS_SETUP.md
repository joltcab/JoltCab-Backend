# 🔴 Redis Setup Guide

## ✅ Redis Configurado Exitosamente

### 📋 Configuración Actual

Tu archivo `.env` ahora incluye:

```bash
# Redis Configuration
USE_REDIS=true
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 🔧 ¿Qué hace esto?

**Socket.IO con Redis Adapter:**
- ✅ Permite múltiples instancias del servidor
- ✅ Notificaciones en tiempo real funcionan en cluster
- ✅ Sesiones compartidas entre instancias
- ✅ Mejor rendimiento en producción

### 🚀 Cómo Reiniciar el Servidor

**Opción 1: Reinicio Manual**
```bash
# 1. Detener el servidor actual
# Presiona Ctrl+C en la terminal donde está corriendo

# 2. Iniciar de nuevo
npm start
# o
node server.js
```

**Opción 2: Con PM2 (Recomendado para producción)**
```bash
# Si usas PM2
pm2 restart joltcab-backend

# O reiniciar todos
pm2 restart all
```

**Opción 3: Kill y Start**
```bash
# Encontrar el proceso
ps aux | grep "node server.js" | grep -v grep

# Matar el proceso (reemplaza PID con el número que veas)
kill 37858

# Iniciar de nuevo
npm start
```

### ✅ Verificar que Redis está Activo

Después de reiniciar, verifica en los logs del servidor:

**Deberías ver:**
```
✅ Socket.IO using Redis adapter (multi-instance support)
```

**En lugar de:**
```
📡 Socket.IO using in-memory adapter (development mode)
```

### 🧪 Probar Redis

**1. Verificar conexión:**
```bash
redis-cli ping
# Debe responder: PONG
```

**2. Ver keys en Redis:**
```bash
redis-cli KEYS "*"
```

**3. Ver estadísticas:**
```bash
redis-cli INFO stats
```

**4. Monitor en tiempo real:**
```bash
redis-cli MONITOR
# Verás todos los comandos que se ejecutan
```

### 🌐 Para Producción (Railway)

Cuando despliegues a Railway, necesitas:

**1. Agregar Redis Service en Railway:**
```
1. Dashboard → New → Database → Redis
2. Copiar las variables de entorno
3. Agregar a tu servicio:
   - REDIS_HOST
   - REDIS_PORT
   - REDIS_PASSWORD (si aplica)
```

**2. Actualizar .env en Railway:**
```bash
USE_REDIS=true
REDIS_HOST=redis.railway.internal  # O la URL que te dé Railway
REDIS_PORT=6379
REDIS_PASSWORD=tu_password_aqui    # Si Railway lo requiere
```

### 🔍 Troubleshooting

**Error: "Redis connection refused"**
```bash
# Verificar que Redis está corriendo
brew services list | grep redis

# Si no está corriendo, iniciarlo
brew services start redis

# O manualmente
redis-server
```

**Error: "Cannot find module '@socket.io/redis-adapter'"**
```bash
# Instalar dependencias
npm install @socket.io/redis-adapter redis
```

**Quiero desactivar Redis:**
```bash
# En .env cambiar a:
USE_REDIS=false

# Y reiniciar el servidor
```

### 📊 Beneficios de Redis

**Desarrollo:**
- ✅ Práctica para producción
- ✅ Mejor debugging de notificaciones
- ✅ Persistencia de datos entre reinicios

**Producción:**
- ✅ **Escalabilidad horizontal** - Múltiples instancias
- ✅ **Alta disponibilidad** - Failover automático
- ✅ **Rendimiento** - Caché rápido
- ✅ **Notificaciones en tiempo real** - Entre instancias

### 🎯 Próximos Pasos

1. ✅ Redis configurado en `.env`
2. 🔄 Reiniciar el servidor
3. ✅ Verificar logs: "Socket.IO using Redis adapter"
4. 🧪 Probar notificaciones en tiempo real
5. 🚀 Desplegar a producción con Redis

### 📝 Notas

- Redis está corriendo en tu Mac (puerto 6379)
- Versión: 7.2.6
- Uptime: Estable
- Para desarrollo local, Redis es opcional pero recomendado
- Para producción/cluster, Redis es **requerido**

---

**¿Necesitas ayuda?**
- Verificar Redis: `redis-cli ping`
- Ver logs: `tail -f logs/app.log`
- Monitorear: `redis-cli MONITOR`
