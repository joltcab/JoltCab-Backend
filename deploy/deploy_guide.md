# 🚀 Guía de Despliegue - JoltCab Backend

## Comparación: AWS vs Google Cloud

### AWS EC2 (Recomendado para inicio)
| Característica | Detalle |
|----------------|---------|
| **Instancia** | t3.medium (2 vCPU, 4GB RAM) |
| **Costo** | ~$30/mes + $10 storage = **$40/mes** |
| **Ventajas** | ✅ Más documentación, ✅ Mejor soporte, ✅ Más servicios |
| **Desventajas** | ❌ Interfaz compleja para principiantes |

### Google Cloud Compute Engine
| Característica | Detalle |
|----------------|---------|
| **Instancia** | e2-medium (2 vCPU, 4GB RAM) |
| **Costo** | ~$25/mes + $10 storage = **$35/mes** |
| **Ventajas** | ✅ $300 créditos gratis, ✅ Interfaz más simple, ✅ Mejor red |
| **Desventajas** | ❌ Menos documentación en español |

---

## 📋 Opción 1: Despliegue en AWS EC2

### Paso 1: Crear Instancia EC2

```bash
# En AWS Console:
1. EC2 > Launch Instance
2. Nombre: joltcab-backend
3. AMI: Ubuntu Server 22.04 LTS
4. Tipo: t3.medium
5. Key pair: Crear nuevo (guardar .pem)
6. Security Group:
   - SSH (22) - Tu IP
   - HTTP (80) - 0.0.0.0/0
   - HTTPS (443) - 0.0.0.0/0
   - Custom TCP (5003) - 0.0.0.0/0 (temporal)
7. Storage: 30GB gp3
8. Launch
```

### Paso 2: Conectar a la Instancia

```bash
# Cambiar permisos de la key
chmod 400 joltcab-key.pem

# Conectar por SSH
ssh -i joltcab-key.pem ubuntu@TU_IP_PUBLICA
```

### Paso 3: Ejecutar Script de Instalación

```bash
# Subir el script
scp -i joltcab-key.pem deploy/aws_setup.sh ubuntu@TU_IP_PUBLICA:~

# Ejecutar
chmod +x aws_setup.sh
./aws_setup.sh
```

### Paso 4: Subir Código

```bash
# Desde tu máquina local
cd /Users/odgmusic/Project_JoltCab/backend

# Crear archivo comprimido (excluir node_modules)
tar -czf joltcab-backend.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='logs' \
  --exclude='*.log' \
  .

# Subir a servidor
scp -i joltcab-key.pem joltcab-backend.tar.gz ubuntu@TU_IP_PUBLICA:/home/joltcab/

# En el servidor
ssh -i joltcab-key.pem ubuntu@TU_IP_PUBLICA
sudo su - joltcab
cd /home/joltcab
tar -xzf joltcab-backend.tar.gz -C app/
cd app
npm install --production
```

### Paso 5: Configurar Variables de Entorno

```bash
# Copiar y editar .env
cp deploy/.env.production .env
nano .env

# Cambiar:
# - SESSION_SECRET (generar uno aleatorio)
# - Configurar servicios externos si los usas
```

### Paso 6: Configurar MongoDB

```bash
# Crear base de datos y usuario
mongosh

use joltcab
db.createUser({
  user: "joltcab_user",
  pwd: "PASSWORD_SEGURO_AQUI",
  roles: [{ role: "readWrite", db: "joltcab" }]
})
exit

# Actualizar .env con credenciales
MONGODB_URI=mongodb://joltcab_user:PASSWORD_SEGURO_AQUI@localhost:27017/joltcab
```

### Paso 7: Seed de Datos Iniciales

```bash
# Ejecutar seed de SMS templates
node seed_sms_templates.js

# Verificar
mongosh joltcab
db.sms_details.find()
exit
```

### Paso 8: Configurar Nginx

```bash
# Copiar configuración
sudo cp deploy/nginx_config.conf /etc/nginx/sites-available/joltcab

# Editar dominio
sudo nano /etc/nginx/sites-available/joltcab
# Cambiar: server_name tu-dominio.com

# Activar sitio
sudo ln -s /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Probar configuración
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
```

### Paso 9: Iniciar con PM2

```bash
# Crear directorio de logs
mkdir -p /home/joltcab/logs

# Iniciar aplicación
cd /home/joltcab/app
pm2 start deploy/pm2_config.json

# Verificar
pm2 status
pm2 logs

# Configurar inicio automático
pm2 startup
pm2 save
```

### Paso 10: Configurar SSL (Opcional pero Recomendado)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Auto-renovación
sudo systemctl status certbot.timer
```

---

## 📋 Opción 2: Despliegue en Google Cloud

### Paso 1: Crear VM en Google Cloud

```bash
# En Google Cloud Console:
1. Compute Engine > VM instances > Create
2. Nombre: joltcab-backend
3. Región: us-central1 (o más cercana)
4. Machine type: e2-medium (2 vCPU, 4GB)
5. Boot disk: Ubuntu 22.04 LTS, 30GB SSD
6. Firewall: Allow HTTP, HTTPS
7. Create
```

### Paso 2: Configurar Firewall

```bash
# En VPC Network > Firewall Rules > Create
Nombre: allow-joltcab-api
Target tags: joltcab-backend
Source IP: 0.0.0.0/0
Protocols: tcp:5003

# Aplicar tag a la VM
Compute Engine > VM instances > joltcab-backend > Edit
Network tags: joltcab-backend
Save
```

### Paso 3: Conectar por SSH

```bash
# Desde Google Cloud Console
# Click en SSH junto a tu instancia
# O usa gcloud CLI:

gcloud compute ssh joltcab-backend --zone=us-central1-a
```

### Paso 4-10: Igual que AWS

Los pasos 4-10 son idénticos a AWS EC2.

---

## 🔍 Verificación Post-Despliegue

```bash
# 1. Verificar servicios
sudo systemctl status mongod
sudo systemctl status redis-server
sudo systemctl status nginx
pm2 status

# 2. Verificar logs
pm2 logs joltcab-api --lines 50

# 3. Probar API
curl http://localhost:5003/admin
curl http://TU_IP_PUBLICA/admin

# 4. Verificar MongoDB
mongosh joltcab
db.settings.findOne()
exit

# 5. Verificar Redis
redis-cli ping
```

---

## 📊 Monitoreo

```bash
# Ver uso de recursos
htop

# Ver logs en tiempo real
pm2 logs

# Monitoreo PM2
pm2 monit

# Logs de Nginx
sudo tail -f /var/log/nginx/joltcab_access.log
sudo tail -f /var/log/nginx/joltcab_error.log
```

---

## 🔄 Actualizar Código

```bash
# Desde tu máquina local
tar -czf joltcab-backend.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  .

scp -i joltcab-key.pem joltcab-backend.tar.gz ubuntu@TU_IP_PUBLICA:/home/joltcab/

# En el servidor
ssh -i joltcab-key.pem ubuntu@TU_IP_PUBLICA
sudo su - joltcab
cd /home/joltcab/app
pm2 stop joltcab-api
tar -xzf ../joltcab-backend.tar.gz
npm install --production
pm2 restart joltcab-api
```

---

## 🚨 Troubleshooting

### Servidor no responde
```bash
pm2 restart joltcab-api
pm2 logs --err
```

### MongoDB no conecta
```bash
sudo systemctl restart mongod
mongosh --eval "db.adminCommand('ping')"
```

### Redis no conecta
```bash
sudo systemctl restart redis-server
redis-cli ping
```

### Nginx error
```bash
sudo nginx -t
sudo systemctl restart nginx
sudo tail -f /var/log/nginx/error.log
```

---

## 💰 Costos Estimados

### AWS EC2 (t3.medium)
- Instancia: $30/mes
- Storage 30GB: $3/mes
- Transfer 100GB: $9/mes
- **Total: ~$42/mes**

### Google Cloud (e2-medium)
- Instancia: $25/mes
- Storage 30GB: $3/mes
- Transfer 100GB: $12/mes
- **Total: ~$40/mes**
- **+ $300 créditos gratis primeros 90 días**

---

## 🎯 Recomendación Final

### Para Empezar: **Google Cloud**
- ✅ $300 créditos gratis
- ✅ Interfaz más simple
- ✅ Ligeramente más barato

### Para Producción: **AWS**
- ✅ Más servicios disponibles
- ✅ Mejor documentación
- ✅ Más fácil escalar después

### Ambos soportan:
- ✅ Migración a servicios administrados después
- ✅ Auto-scaling cuando lo necesites
- ✅ Backups automáticos
- ✅ Monitoreo avanzado

---

## 📞 Próximos Pasos Después del Despliegue

1. **Configurar dominio** (Namecheap, GoDaddy, etc.)
2. **Configurar SSL** con Let's Encrypt
3. **Configurar backups** de MongoDB
4. **Configurar monitoreo** (UptimeRobot gratis)
5. **Documentar API** con Swagger/Postman

---

## 🔐 Seguridad Adicional

```bash
# Cambiar puerto SSH
sudo nano /etc/ssh/sshd_config
# Port 2222

# Deshabilitar login root
PermitRootLogin no

# Reiniciar SSH
sudo systemctl restart sshd

# Configurar fail2ban
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
```

---

¿Necesitas ayuda con algún paso específico?
