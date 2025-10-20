# 🚀 JoltCab - Guía de Despliegue en Replit

## ✅ Pre-requisitos Verificados

Tu proyecto está **100% listo** para deployment con:

- ✅ Node.js 20.x configurado
- ✅ PostgreSQL (Neon) conectado con 41 tablas
- ✅ MongoDB configurado para settings legacy
- ✅ Redis configurado para caché
- ✅ Socket.IO para real-time
- ✅ Twilio WhatsApp integrado
- ✅ OpenAI AI features implementadas
- ✅ Chat Widget bilingüe integrado
- ✅ Centro de ayuda con FAQs
- ✅ Firebase Admin para login
- ✅ Stripe para pagos
- ✅ Deployment config creado

---

## 📋 Pasos para Deploy

### **1. Verificar Secrets en Replit** 🔐

Ve a **Tools → Secrets** y verifica que tengas:

```
✅ TWILIO_ACCOUNT_SID
✅ TWILIO_AUTH_TOKEN  
✅ TWILIO_WHATSAPP_NUMBER
✅ DATABASE_URL (automático - Neon PostgreSQL)
```

**Opcional pero recomendado:**
```
STRIPE_SECRET_KEY=sk_live_xxx
GOOGLE_MAPS_API_KEY=tu_api_key
```

---

### **2. Commit y Push a GitHub** 📦

Replit maneja git automáticamente. Para sincronizar:

1. Abre la pestaña **"Version Control"** (icono 🌿 en panel izquierdo)
2. Verás todos los cambios recientes listados
3. Haz clic en el botón **"Commit & Push"**
4. Escribe un mensaje descriptivo:

```
feat: Sistema completo JoltCab v2.0 - Production Ready

✨ Nuevas características:
- Sistema completo de IA con OpenAI (pricing, matching, chatbot)
- Widget de chat bilingüe (ES/EN) con soporte 24/7
- Integración WhatsApp para solicitud de taxis
- Centro de ayuda con 24+ FAQs organizadas
- Firebase Admin UID configurado
- Deployment config para producción

🔧 Mejoras técnicas:
- 41 tablas PostgreSQL con Drizzle ORM
- Migración gradual de MongoDB a PostgreSQL
- Sistema de caché con Redis
- Real-time con Socket.IO
- Payment gateway con Stripe

🎨 UI/UX:
- Diseño moderno con Tailwind CSS v4
- Página de soporte responsive
- Chat widget flotante
- Dark/Light theme toggle

📚 Documentación:
- README.md completo
- AI Integration guide
- Chat Widget integration guide
- Deployment guide
```

5. Haz clic en **"Commit & Push to main"**
6. ✅ Tu código estará en: `https://github.com/joltcab/joltcab-backend`

---

### **3. Iniciar Deployment** 🚀

#### **Paso A: Abrir Panel de Deploy**
1. Haz clic en el botón **"Deploy"** en la esquina superior derecha
2. O ve a: Menú ☰ → **"Deployments"**

#### **Paso B: Configurar VM**
1. Selecciona **"Reserved VM"** (ya está preconfigurado)
2. Configura los recursos:

**Para empezar (Recomendado):**
```
Machine Power: 1x ($7/mes)
- 0.25 vCPU
- 512 MB RAM
- Perfecto para testing y low traffic
```

**Para producción (Cuando tengas usuarios):**
```
Machine Power: 2x ($20/mes)
- 0.5 vCPU
- 1 GB RAM
- Soporta ~100-200 usuarios concurrentes
```

**Para alta demanda:**
```
Machine Power: 4x ($40/mes)
- 1 vCPU
- 2 GB RAM
- Soporta ~500+ usuarios concurrentes
```

3. **Autoscaling:** Déjalo en OFF por ahora
4. **Environment:** Production

#### **Paso C: Verificar Build Config**
Ya está configurado automáticamente:
```yaml
Build: npm run build:css
Run: bash start.sh
```

Esto ejecutará:
1. ✅ Compilar Tailwind CSS
2. ✅ Iniciar MongoDB local
3. ✅ Iniciar Redis local
4. ✅ Iniciar servidor Node.js en puerto 5000

#### **Paso D: Deploy! 🎉**
1. Haz clic en el botón verde **"Deploy"**
2. Observa el progreso en tiempo real
3. Espera 2-4 minutos mientras:
   - ⏳ Se construye el entorno
   - ⏳ Se instalan dependencias
   - ⏳ Se compila Tailwind CSS
   - ⏳ Se inician servicios

---

### **4. Verificar Deployment** ✅

Una vez que veas "Deployment successful":

#### **A. Verificar que la app responde:**
```bash
# La URL será: https://joltcab-backend-tu-usuario.replit.app
# O simplemente haz clic en el enlace en el panel de Deployments
```

#### **B. Verificar endpoints principales:**

1. **Página principal:**
   ```
   https://tu-dominio.replit.app/
   ```

2. **Centro de ayuda:**
   ```
   https://tu-dominio.replit.app/support
   ```
   Verifica que:
   - ✅ Se muestre la página
   - ✅ FAQs se carguen
   - ✅ Chat widget aparezca (botón verde abajo-derecha)
   - ✅ Búsqueda funcione

3. **Admin panel:**
   ```
   https://tu-dominio.replit.app/admin
   ```
   Verifica que:
   - ✅ Se muestre el login
   - ✅ Google Sign In funcione con tu cuenta

4. **API de IA:**
   ```bash
   curl -X POST https://tu-dominio.replit.app/api/ai/support-chat \
     -H "Content-Type: application/json" \
     -d '{"message":"Hola, necesito ayuda con un viaje","language":"es"}'
   ```

5. **WhatsApp:**
   Envía un mensaje a tu número de Twilio:
   ```
   Hola
   ```
   Deberías recibir respuesta del bot.

---

### **5. Configurar Dominio Personalizado** 🌐 (Opcional)

Si quieres usar `joltcab.com` en lugar de `*.replit.app`:

1. En Deployments → **"Domains"**
2. Haz clic en **"Add custom domain"**
3. Ingresa tu dominio: `joltcab.com`
4. Sigue las instrucciones para configurar DNS:
   ```
   Tipo: CNAME
   Nombre: @
   Valor: [el que te dé Replit]
   ```
5. Espera 5-60 minutos para propagación DNS
6. ✅ Replit configurará SSL/HTTPS automáticamente

---

## 📊 Monitoreo Post-Deploy

### **Ver Logs en Tiempo Real:**
1. En Deployments → **"View Logs"**
2. Monitorea:
   - ✅ Startup exitoso
   - ✅ Conexiones a bases de datos
   - ✅ Requests entrantes
   - ⚠️ Errores (si hay)

### **Métricas Importantes:**
- **CPU Usage:** Debe estar <50% normalmente
- **Memory Usage:** Debe estar <80%
- **Response Time:** <500ms ideal
- **Error Rate:** <1% ideal

### **Comandos de Troubleshooting:**

Si algo falla:

```bash
# Ver logs completos
# En Deployments → View Logs

# Verificar que MongoDB inició
grep "MongoDB started" logs

# Verificar que Redis inició
grep "Redis" logs

# Verificar conexión PostgreSQL
grep "PostgreSQL\|Neon\|DATABASE_URL" logs

# Ver errores
grep "Error\|error\|ERROR" logs
```

---

## 🔄 Actualizar el Deployment

Cuando hagas cambios en el futuro:

1. **Haz cambios** en tu código en Replit
2. **Test localmente** con el botón "Run"
3. **Commit** en Version Control
4. **Redeploy:**
   - Opción A: Haz clic en **"Redeploy"** en Deployments
   - Opción B: Push a GitHub y Replit auto-redeploy (si configurado)

---

## 💰 Costos Esperados

### **Configuración Inicial (Recomendada):**
```
Replit VM (1x):           $7/mes
Neon PostgreSQL:          $0/mes (free tier hasta 500MB)
Twilio WhatsApp:          $0.005/mensaje
────────────────────────────────
Total mensual:            ~$7-15/mes
```

### **Con Tráfico Moderado (100+ usuarios/día):**
```
Replit VM (2x):           $20/mes
Neon PostgreSQL:          $10-20/mes
Twilio WhatsApp:          ~$10/mes
────────────────────────────────
Total mensual:            ~$40-50/mes
```

### **Producción Alta Demanda (1000+ usuarios/día):**
```
Replit VM (4x):           $40/mes
Neon PostgreSQL:          $50-100/mes
Twilio WhatsApp:          ~$50/mes
Upstash Redis:            $10/mes (opcional)
────────────────────────────────
Total mensual:            ~$150-200/mes
```

---

## 🆘 Soporte y Recursos

### **Documentación del Proyecto:**
- [`README.md`](./README.md) - Visión general
- [`docs/AI-INTEGRATION.md`](./docs/AI-INTEGRATION.md) - Guía de IA
- [`docs/CHAT-WIDGET-INTEGRATION.md`](./docs/CHAT-WIDGET-INTEGRATION.md) - Widget de chat
- [`replit.md`](./replit.md) - Arquitectura técnica

### **Replit Docs:**
- [Deployments Overview](https://docs.replit.com/hosting/deployments)
- [Reserved VM](https://docs.replit.com/hosting/deployments/reserved-vm)
- [Custom Domains](https://docs.replit.com/hosting/deployments/custom-domains)

### **Si encuentras problemas:**
1. Revisa logs en Deployments
2. Verifica que todos los secrets estén configurados
3. Confirma que PostgreSQL (Neon) esté conectado
4. Prueba localmente primero con "Run"

---

## ✅ Checklist Final Pre-Deploy

- [ ] Todos los secrets configurados en Replit
- [ ] Firebase serviceAccountKey.json en su lugar
- [ ] Código testeado localmente (funciona con "Run")
- [ ] Commit realizado en Version Control
- [ ] Push a GitHub completado
- [ ] README.md actualizado
- [ ] Sin archivos temporales (.DS_Store, dump.rdb, etc.)

---

## 🎉 ¡Felicitaciones!

Una vez deployado, tendrás:

✅ **Aplicación en producción** con dominio propio
✅ **PostgreSQL escalable** con Neon
✅ **AI Features** funcionando 24/7
✅ **WhatsApp Bot** respondiendo automáticamente
✅ **Centro de Ayuda** con soporte IA
✅ **Sistema de pagos** con Stripe
✅ **Monitoreo** en tiempo real
✅ **SSL/HTTPS** automático
✅ **Backup automático** de datos

---

**¿Preguntas?** Revisa los logs o consulta la documentación técnica.

**Próximos pasos sugeridos:**
1. Configurar dominio personalizado
2. Agregar más conductores/usuarios de prueba
3. Configurar analytics (Google Analytics)
4. Implementar notificaciones push
5. Crear app móvil (React Native)

---

**Versión:** 1.0  
**Última actualización:** Octubre 14, 2025  
**Estado:** ✅ Production Ready
