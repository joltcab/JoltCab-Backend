# 🚀 Guía Completa: Despliegue en Google Cloud

## 💰 Ventajas de Google Cloud

- ✅ **$300 USD en créditos gratis** (válidos 90 días)
- ✅ **3 meses completamente gratis** para probar
- ✅ Interfaz más intuitiva que AWS
- ✅ Red global más rápida
- ✅ Mejor integración con Firebase (para notificaciones push)

---

## 📋 Paso 1: Crear Cuenta en Google Cloud

### 1.1 Registrarse

```
1. Ir a: https://cloud.google.com/free
2. Click en "Comenzar gratis" o "Get started for free"
3. Iniciar sesión con tu cuenta de Google
4. Completar información:
   - Tipo de cuenta: Individual o Empresa
   - País: Tu país
   - Aceptar términos
5. Agregar tarjeta de crédito/débito
   ⚠️ NO te cobrarán sin tu autorización
   ⚠️ Solo para verificación
6. Click en "Iniciar mi prueba gratuita"
```

### 1.2 Verificar Créditos

```
1. En el dashboard, verás:
   "Crédito de prueba gratuita: $300.00"
2. Válido por 90 días
```

---

## 📋 Paso 2: Crear Proyecto

```
1. En la consola de Google Cloud
2. Click en el selector de proyectos (arriba izquierda)
3. Click en "Nuevo proyecto"
4. Nombre: joltcab-backend
5. Ubicación: Sin organización
6. Click en "Crear"
7. Esperar 30 segundos
8. Seleccionar el proyecto creado
```

---

## 📋 Paso 3: Crear Máquina Virtual (VM)

### 3.1 Ir a Compute Engine

```
1. Menú hamburguesa (☰) > Compute Engine > VM instances
2. Si es primera vez, click en "Habilitar API" (esperar 2 minutos)
3. Click en "Crear instancia"
```

### 3.2 Configurar la VM

```yaml
Nombre: joltcab-backend

Región: us-central1 (Iowa)
Zona: us-central1-a

Serie de máquinas: E2
Tipo de máquina: e2-medium
  - 2 vCPU
  - 4 GB memoria
  - Costo: ~$25/mes (GRATIS con créditos)

Disco de arranque:
  - Click en "Cambiar"
  - Sistema operativo: Ubuntu
  - Versión: Ubuntu 22.04 LTS
  - Tipo de disco de arranque: SSD persistente
  - Tamaño: 30 GB
  - Click en "Seleccionar"

Firewall:
  ✅ Permitir tráfico HTTP
  ✅ Permitir tráfico HTTPS

Opciones avanzadas > Redes:
  - Etiquetas de red: joltcab-backend
```

### 3.3 Crear la VM

```
1. Click en "Crear" (abajo de la página)
2. Esperar 1-2 minutos
3. Verás tu VM con un ✓ verde
```

---

## 📋 Paso 4: Configurar Firewall

### 4.1 Crear Regla para API (Puerto 5003)

```
1. Menú (☰) > VPC Network > Firewall
2. Click en "Crear regla de firewall"

Configuración:
  Nombre: allow-joltcab-api
  Registros: Desactivado
  Red: default
  Prioridad: 1000
  Dirección del tráfico: Entrada
  Acción en caso de coincidencia: Permitir
  Destinos: Etiquetas de destino especificadas
  Etiquetas de destino: joltcab-backend
  Filtro de origen: Rangos de IPv4
  Rangos de IPv4 de origen: 0.0.0.0/0
  Protocolos y puertos:
    ✅ TCP: 5003

3. Click en "Crear"
```

### 4.2 Crear Regla para SSH Personalizado (Opcional)

```
Nombre: allow-ssh-custom
Etiquetas de destino: joltcab-backend
Rangos de IPv4 de origen: 0.0.0.0/0
TCP: 22

Click en "Crear"
```

---

## 📋 Paso 5: Conectar a la VM

### 5.1 Opción A: SSH desde el Navegador (Más Fácil)

```
1. Ir a Compute Engine > VM instances
2. Encontrar tu VM: joltcab-backend
3. Click en "SSH" (botón en la columna "Conectar")
4. Se abrirá una terminal en el navegador
5. ¡Listo! Ya estás conectado
```

### 5.2 Opción B: SSH desde tu Terminal

```bash
# Instalar Google Cloud SDK (primera vez)
# Mac:
brew install --cask google-cloud-sdk

# Inicializar
gcloud init

# Conectar
gcloud compute ssh joltcab-backend --zone=us-central1-a
```

---

## 📋 Paso 6: Instalar Software Base

### 6.1 Subir Script de Instalación

```bash
# Desde tu máquina local (nueva terminal)
cd /Users/odgmusic/Project_JoltCab/backend

# Subir script
gcloud compute scp deploy/aws_setup.sh joltcab-backend:~ --zone=us-central1-a
```

### 6.2 Ejecutar Instalación

```bash
# En la terminal SSH de la VM
chmod +x aws_setup.sh
./aws_setup.sh

# Esperar 5-10 minutos
# Verás mensajes de instalación
```

### 6.3 Verificar Instalación

```bash
# Verificar versiones
node --version          # Debe mostrar v18.x.x
npm --version           # Debe mostrar 9.x.x
mongod --version        # Debe mostrar 6.0.x
redis-cli --version     # Debe mostrar 7.x.x
pm2 --version          # Debe mostrar 5.x.x

# Verificar servicios
sudo systemctl status mongod
sudo systemctl status redis-server
sudo systemctl status nginx
```

---

## 📋 Paso 7: Subir Código de la Aplicación

### 7.1 Preparar Código

```bash
# En tu máquina local
cd /Users/odgmusic/Project_JoltCab/backend

# Crear archivo comprimido
tar -czf joltcab-backend.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='logs' \
  --exclude='*.log' \
  --exclude='.DS_Store' \
  .

# Verificar tamaño (debe ser < 100MB)
ls -lh joltcab-backend.tar.gz
```

### 7.2 Subir a Google Cloud

```bash
# Subir archivo
gcloud compute scp joltcab-backend.tar.gz joltcab-backend:/tmp/ --zone=us-central1-a

# Esto tomará 1-3 minutos dependiendo de tu conexión
```

### 7.3 Descomprimir en el Servidor

```bash
# En la terminal SSH de la VM
sudo mkdir -p /home/joltcab/app
sudo chown -R $USER:$USER /home/joltcab
cd /home/joltcab/app
tar -xzf /tmp/joltcab-backend.tar.gz
```

---

## 📋 Paso 8: Instalar Dependencias

```bash
# En la VM
cd /home/joltcab/app

# Instalar dependencias de producción
npm install --production

# Esto tomará 3-5 minutos
# Verás muchos mensajes, es normal
```

---

## 📋 Paso 9: Configurar MongoDB

### 9.1 Crear Base de Datos y Usuario

```bash
# Conectar a MongoDB
mongosh

# Ejecutar estos comandos en mongosh:
use joltcab

db.createUser({
  user: "joltcab_user",
  pwd: "JoltCab2024!Secure",  // ⚠️ CAMBIAR por una contraseña segura
  roles: [
    { role: "readWrite", db: "joltcab" },
    { role: "dbAdmin", db: "joltcab" }
  ]
})

// Verificar
db.auth("joltcab_user", "JoltCab2024!Secure")
// Debe mostrar: { ok: 1 }

exit
```

### 9.2 Configurar Autenticación MongoDB

```bash
# Editar configuración de MongoDB
sudo nano /etc/mongod.conf

# Buscar la sección 'security:' y agregar:
security:
  authorization: enabled

# Guardar: Ctrl+O, Enter, Ctrl+X

# Reiniciar MongoDB
sudo systemctl restart mongod

# Verificar
sudo systemctl status mongod
```

---

## 📋 Paso 10: Configurar Variables de Entorno

```bash
# En la VM
cd /home/joltcab/app

# Crear archivo .env
nano .env
```

### Copiar y pegar esto (ajustar valores):

```bash
# Entorno
NODE_ENV=production
PORT=5003

# MongoDB
MONGODB_URI=mongodb://joltcab_user:JoltCab2024!Secure@localhost:27017/joltcab

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Sesiones (CAMBIAR por algo aleatorio)
SESSION_SECRET=tu_secret_super_seguro_y_aleatorio_aqui_123456

# AWS S3 (Opcional - dejar vacío por ahora)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_BUCKET_NAME=

# Twilio SMS (Opcional)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Stripe (Opcional)
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=

# Firebase (Opcional)
FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=
```

Guardar: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## 📋 Paso 11: Seed de Datos Iniciales

```bash
# En la VM
cd /home/joltcab/app

# Ejecutar seed de SMS templates
node seed_sms_templates.js

# Debes ver:
# ✓ Conectado a MongoDB
# ✓ Templates antiguos eliminados
# ✓ 8 templates de SMS insertados exitosamente

# Verificar en MongoDB
mongosh -u joltcab_user -p JoltCab2024!Secure joltcab
db.sms_details.find().pretty()
exit
```

---

## 📋 Paso 12: Configurar Nginx

### 12.1 Copiar Configuración

```bash
# En la VM
cd /home/joltcab/app

# Copiar configuración de Nginx
sudo cp deploy/nginx_config.conf /etc/nginx/sites-available/joltcab
```

### 12.2 Editar Configuración

```bash
# Obtener IP externa de tu VM
curl ifconfig.me
# Anota esta IP, ejemplo: 34.123.45.67

# Editar configuración
sudo nano /etc/nginx/sites-available/joltcab

# Buscar la línea:
server_name tu-dominio.com www.tu-dominio.com;

# Cambiar por tu IP (o dominio si tienes):
server_name 34.123.45.67;

# Guardar: Ctrl+O, Enter, Ctrl+X
```

### 12.3 Activar Sitio

```bash
# Crear enlace simbólico
sudo ln -s /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/

# Eliminar sitio default
sudo rm /etc/nginx/sites-enabled/default

# Probar configuración
sudo nginx -t
# Debe mostrar: syntax is ok, test is successful

# Reiniciar Nginx
sudo systemctl restart nginx

# Verificar estado
sudo systemctl status nginx
```

---

## 📋 Paso 13: Iniciar Aplicación con PM2

### 13.1 Crear Directorio de Logs

```bash
mkdir -p /home/joltcab/logs
```

### 13.2 Iniciar con PM2

```bash
cd /home/joltcab/app

# Iniciar aplicación
pm2 start deploy/pm2_config.json

# Verificar estado
pm2 status
# Debe mostrar: joltcab-api | online | 4 instances

# Ver logs
pm2 logs --lines 50
```

### 13.3 Configurar Inicio Automático

```bash
# Configurar PM2 para iniciar al arrancar el sistema
pm2 startup

# Copiar y ejecutar el comando que te muestra
# Ejemplo: sudo env PATH=$PATH:/usr/bin...

# Guardar configuración actual
pm2 save
```

---

## 📋 Paso 14: Verificar Funcionamiento

### 14.1 Verificar Servicios

```bash
# MongoDB
sudo systemctl status mongod

# Redis
sudo systemctl status redis-server

# Nginx
sudo systemctl status nginx

# PM2
pm2 status

# Todos deben estar "active (running)" o "online"
```

### 14.2 Probar API Localmente

```bash
# En la VM
curl http://localhost:5003/admin
# Debe mostrar HTML

curl http://localhost/admin
# Debe mostrar HTML (a través de Nginx)
```

### 14.3 Probar desde Internet

```bash
# Obtener IP externa
gcloud compute instances describe joltcab-backend \
  --zone=us-central1-a \
  --format='get(networkInterfaces[0].accessConfigs[0].natIP)'

# Desde tu navegador:
http://TU_IP_EXTERNA/admin

# Debes ver la página de login de JoltCab
```

---

## 📋 Paso 15: Configurar IP Estática (Recomendado)

```bash
# Por defecto, la IP es efímera (cambia al reiniciar)
# Reservar IP estática:

1. Ir a: VPC Network > IP addresses
2. Click en "Reservar dirección IP estática externa"
3. Nombre: joltcab-backend-ip
4. Tipo: Regional
5. Región: us-central1
6. Adjuntar a: joltcab-backend
7. Click en "Reservar"

# Ahora tu IP no cambiará nunca
```

---

## 📋 Paso 16: Configurar Dominio (Opcional)

### Si tienes un dominio:

```bash
# 1. En tu proveedor de dominio (GoDaddy, Namecheap, etc.)
#    Crear registro A:
#    Nombre: @ (o www)
#    Tipo: A
#    Valor: TU_IP_ESTATICA
#    TTL: 3600

# 2. Esperar 5-30 minutos para propagación DNS

# 3. Actualizar Nginx
sudo nano /etc/nginx/sites-available/joltcab
# Cambiar: server_name tu-dominio.com www.tu-dominio.com;

# 4. Reiniciar Nginx
sudo systemctl restart nginx

# 5. Instalar SSL con Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Seguir instrucciones, elegir:
# - Email para notificaciones
# - Aceptar términos
# - Redirigir HTTP a HTTPS: Yes

# ¡Listo! Tu sitio ahora tiene HTTPS
```

---

## 🎉 ¡Despliegue Completado!

Tu backend está funcionando en:
- **HTTP**: `http://TU_IP_EXTERNA`
- **API**: `http://TU_IP_EXTERNA/admin`
- **Con dominio**: `https://tu-dominio.com`

---

## 📊 Monitoreo y Mantenimiento

### Ver Logs

```bash
# Logs de la aplicación
pm2 logs joltcab-api

# Logs de Nginx
sudo tail -f /var/log/nginx/joltcab_access.log
sudo tail -f /var/log/nginx/joltcab_error.log

# Logs de MongoDB
sudo tail -f /var/log/mongodb/mongod.log
```

### Comandos Útiles PM2

```bash
pm2 status              # Ver estado
pm2 restart joltcab-api # Reiniciar
pm2 stop joltcab-api    # Detener
pm2 logs                # Ver logs
pm2 monit               # Monitor en tiempo real
```

### Actualizar Código

```bash
# 1. Desde tu máquina local
cd /Users/odgmusic/Project_JoltCab/backend
tar -czf joltcab-backend.tar.gz --exclude='node_modules' .
gcloud compute scp joltcab-backend.tar.gz joltcab-backend:/tmp/ --zone=us-central1-a

# 2. En la VM
cd /home/joltcab/app
pm2 stop joltcab-api
tar -xzf /tmp/joltcab-backend.tar.gz
npm install --production
pm2 restart joltcab-api
pm2 logs
```

---

## 💰 Monitorear Costos

```bash
# Ver uso de créditos
1. Ir a: Facturación > Información general
2. Verás: "Crédito restante: $XXX.XX"
3. También: "Costo estimado este mes: $XX.XX"

# Configurar alertas de presupuesto
1. Facturación > Presupuestos y alertas
2. Crear presupuesto
3. Nombre: JoltCab Backend
4. Cantidad: $50
5. Alertas: 50%, 90%, 100%
6. Guardar
```

---

## 🔒 Seguridad Adicional

```bash
# Cambiar puerto SSH (opcional)
sudo nano /etc/ssh/sshd_config
# Cambiar: Port 2222
sudo systemctl restart sshd

# Instalar fail2ban
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Configurar firewall UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 5003/tcp
sudo ufw --force enable
```

---

## 🆘 Troubleshooting

### Problema: No puedo conectar por SSH
```bash
# Verificar firewall en Google Cloud
VPC Network > Firewall > Buscar regla SSH

# Reiniciar VM
gcloud compute instances reset joltcab-backend --zone=us-central1-a
```

### Problema: API no responde
```bash
pm2 restart joltcab-api
pm2 logs --err
```

### Problema: MongoDB no conecta
```bash
sudo systemctl restart mongod
mongosh -u joltcab_user -p
```

### Problema: Nginx error
```bash
sudo nginx -t
sudo systemctl restart nginx
sudo tail -f /var/log/nginx/error.log
```

---

## 📞 Soporte

- **Google Cloud**: https://cloud.google.com/support
- **Documentación**: https://cloud.google.com/docs
- **Comunidad**: https://stackoverflow.com/questions/tagged/google-cloud-platform

---

¡Tu backend JoltCab está listo en Google Cloud! 🎉
