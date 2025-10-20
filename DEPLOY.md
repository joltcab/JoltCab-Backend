# 🚀 Guía de Despliegue - JoltCab Backend en Google Cloud

## 📋 Requisitos Previos

- Cuenta de Google Cloud activa
- VM `joltcab-backend` corriendo en `us-central1-a`
- IP externa: `35.188.51.101`
- Dominio: `joltcab.net` (opcional)
- `gcloud` CLI instalado y configurado

## 🎯 Despliegue Rápido (Si el servidor ya está configurado)

```bash
# Desde tu máquina local
cd /Users/odgmusic/JoltCab_App/joltcab-backend
chmod +x deploy-to-gcloud.sh
./deploy-to-gcloud.sh
```

¡Listo! Tu backend estará disponible en http://35.188.51.101 o http://joltcab.net

---

## 🔧 Configuración Inicial del Servidor (Solo primera vez)

### Paso 1: Conectar al Servidor

```bash
gcloud compute ssh joltcab-backend --zone=us-central1-a
```

### Paso 2: Subir Script de Configuración

Desde tu máquina local (nueva terminal):

```bash
cd /Users/odgmusic/JoltCab_App/joltcab-backend
gcloud compute scp setup-server.sh joltcab-backend:~ --zone=us-central1-a
```

### Paso 3: Ejecutar Configuración

En la VM:

```bash
chmod +x setup-server.sh
./setup-server.sh
```

Esto instalará:
- ✅ Node.js 18.x
- ✅ MongoDB 6.0
- ✅ PM2
- ✅ Nginx
- ✅ Configuración de firewall

**Tiempo estimado:** 10-15 minutos

### Paso 4: Configurar Variables de Entorno

```bash
cd /home/joltcab/app
nano .env
```

Copiar el contenido de `.env.production.example` y ajustar los valores:

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://joltcab_user:JoltCab2024Secure@localhost:27017/joltcab
DATABASE_URL=mongodb://joltcab_user:JoltCab2024Secure@localhost:27017/joltcab
SESSION_SECRET=tu_secret_super_seguro_aqui
JWT_SECRET=otro_secret_diferente_aqui
OPENAI_API_KEY=tu_openai_key
USE_REDIS=false
```

### Paso 5: Subir Credenciales de Firebase

Desde tu máquina local:

```bash
gcloud compute scp serviceAccountKey.json joltcab-backend:/home/joltcab/app/ --zone=us-central1-a
```

### Paso 6: Primer Despliegue

Desde tu máquina local:

```bash
./deploy-to-gcloud.sh
```

---

## 📊 Verificación

### Verificar Servicios

```bash
# Conectar al servidor
gcloud compute ssh joltcab-backend --zone=us-central1-a

# Verificar MongoDB
sudo systemctl status mongod

# Verificar Nginx
sudo systemctl status nginx

# Verificar aplicación
pm2 status

# Ver logs
pm2 logs joltcab-api --lines 50
```

### Probar API

```bash
# Desde el servidor
curl http://localhost:3000/admin

# Desde tu navegador
http://35.188.51.101/admin
http://joltcab.net/admin
```

---

## 🔄 Actualizaciones Futuras

Para actualizar el código:

```bash
cd /Users/odgmusic/JoltCab_App/joltcab-backend
./deploy-to-gcloud.sh
```

El script automáticamente:
1. ✅ Crea backup del código anterior
2. ✅ Sube el nuevo código
3. ✅ Instala dependencias
4. ✅ Reinicia la aplicación

---

## 📝 Comandos Útiles

### Ver Logs

```bash
# Logs de la aplicación
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="pm2 logs"

# Logs de Nginx
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="sudo tail -f /var/log/nginx/joltcab_error.log"
```

### Reiniciar Servicios

```bash
# Reiniciar aplicación
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="pm2 restart joltcab-api"

# Reiniciar Nginx
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="sudo systemctl restart nginx"

# Reiniciar MongoDB
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="sudo systemctl restart mongod"
```

### Monitoreo

```bash
# Estado de PM2
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="pm2 monit"

# Uso de recursos
gcloud compute ssh joltcab-backend --zone=us-central1-a --command="htop"
```

---

## 🔒 Configurar HTTPS (Opcional pero Recomendado)

```bash
# Conectar al servidor
gcloud compute ssh joltcab-backend --zone=us-central1-a

# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d joltcab.net -d www.joltcab.net

# Seguir las instrucciones
# El certificado se renovará automáticamente
```

---

## 🆘 Troubleshooting

### Aplicación no responde

```bash
gcloud compute ssh joltcab-backend --zone=us-central1-a
pm2 restart joltcab-api
pm2 logs --err
```

### MongoDB no conecta

```bash
gcloud compute ssh joltcab-backend --zone=us-central1-a
sudo systemctl restart mongod
mongosh -u joltcab_user -p JoltCab2024Secure joltcab
```

### Nginx error

```bash
gcloud compute ssh joltcab-backend --zone=us-central1-a
sudo nginx -t
sudo systemctl restart nginx
sudo tail -f /var/log/nginx/error.log
```

### Ver backups

```bash
gcloud compute ssh joltcab-backend --zone=us-central1-a
ls -lh /home/joltcab/backups/
```

---

## 💰 Costos Estimados

Con la VM `e2-medium`:
- **Costo mensual:** ~$25-30 USD
- **Con créditos gratuitos:** $0 durante 12 meses

---

## 📞 Soporte

Si encuentras problemas:
1. Revisa los logs: `pm2 logs`
2. Verifica servicios: `pm2 status`
3. Consulta esta guía

---

## ✅ Checklist de Despliegue

- [ ] Servidor configurado con `setup-server.sh`
- [ ] Variables de entorno configuradas en `.env`
- [ ] Credenciales de Firebase subidas
- [ ] Primer despliegue ejecutado
- [ ] API respondiendo en http://35.188.51.101
- [ ] DNS configurado para joltcab.net (opcional)
- [ ] HTTPS configurado con Let's Encrypt (opcional)
- [ ] Backups automáticos funcionando
- [ ] Monitoreo configurado

¡Listo para producción! 🎉
