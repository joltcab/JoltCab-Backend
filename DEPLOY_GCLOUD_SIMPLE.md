# 🚀 Despliegue Simplificado - JoltCab Backend en Google Cloud

## ✅ Tu VM ya está creada
- **Nombre:** joltcab-backend
- **IP:** 35.188.51.101
- **Zona:** us-central1-a
- **Estado:** RUNNING

---

## 📋 Paso 1: Conectar al Servidor

### Opción A: SSH desde el Navegador (RECOMENDADO)

1. Ve a: https://console.cloud.google.com/compute/instances
2. Busca tu VM: **joltcab-backend**
3. Click en el botón **SSH** (columna "Conectar")
4. Se abrirá una terminal en el navegador
5. ¡Listo! Ya estás conectado

---

## 📋 Paso 2: Configurar el Servidor (Solo Primera Vez)

Copia y pega este script completo en la terminal SSH:

```bash
#!/bin/bash
set -e

echo "🚀 Configurando servidor JoltCab Backend..."

# Actualizar sistema
echo "📦 Actualizando sistema..."
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 18.x
echo "📦 Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar MongoDB 6.0
echo "📦 Instalando MongoDB..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Iniciar MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Instalar PM2
echo "📦 Instalando PM2..."
sudo npm install -g pm2

# Instalar Nginx
echo "📦 Instalando Nginx..."
sudo apt install -y nginx

# Crear directorios
echo "📂 Creando directorios..."
sudo mkdir -p /home/joltcab/app
sudo mkdir -p /home/joltcab/logs
sudo mkdir -p /home/joltcab/backups
sudo chown -R $USER:$USER /home/joltcab

echo "✅ Servidor configurado!"
echo ""
echo "Versiones instaladas:"
node --version
npm --version
mongod --version | head -1
pm2 --version
```

**Tiempo estimado:** 10-15 minutos

---

## 📋 Paso 3: Configurar MongoDB

En la misma terminal SSH, ejecuta:

```bash
# Conectar a MongoDB
mongosh

# Copiar y pegar estos comandos:
use joltcab

db.createUser({
  user: "joltcab_user",
  pwd: "JoltCab2024Secure",
  roles: [
    { role: "readWrite", db: "joltcab" },
    { role: "dbAdmin", db: "joltcab" }
  ]
})

db.auth("joltcab_user", "JoltCab2024Secure")

exit
```

Ahora habilita autenticación:

```bash
# Editar configuración
sudo nano /etc/mongod.conf

# Buscar la línea que dice:
#security:

# Cambiarla por:
security:
  authorization: enabled

# Guardar: Ctrl+O, Enter, Ctrl+X

# Reiniciar MongoDB
sudo systemctl restart mongod
sudo systemctl status mongod
```

---

## 📋 Paso 4: Subir el Código

### Desde tu máquina local (nueva terminal):

```bash
cd /Users/odgmusic/JoltCab_App/joltcab-backend

# Crear paquete
tar -czf joltcab-backend.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='logs' \
  --exclude='*.log' \
  --exclude='.DS_Store' \
  .

# Ver tamaño
ls -lh joltcab-backend.tar.gz
```

### Subir usando la consola web:

1. Ve a: https://console.cloud.google.com/compute/instances
2. Click en **joltcab-backend**
3. Click en **Editar** (arriba)
4. Scroll hasta **Metadatos personalizados**
5. Vuelve a la terminal SSH

### O usa gcloud (si está configurado):

```bash
gcloud compute scp joltcab-backend.tar.gz joltcab-backend:/tmp/ --zone=us-central1-a
```

---

## 📋 Paso 5: Descomprimir y Configurar

En la terminal SSH:

```bash
# Descomprimir
cd /home/joltcab/app
tar -xzf /tmp/joltcab-backend.tar.gz

# Instalar dependencias
npm install --production

# Crear archivo .env
nano .env
```

Pega esto en el archivo `.env`:

```env
NODE_ENV=production
PORT=3000

MONGODB_URI=mongodb://joltcab_user:JoltCab2024Secure@localhost:27017/joltcab
DATABASE_URL=mongodb://joltcab_user:JoltCab2024Secure@localhost:27017/joltcab

SESSION_SECRET=joltcab_secret_super_seguro_123456789
JWT_SECRET=joltcab_jwt_secret_987654321

OPENAI_API_KEY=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

USE_REDIS=false
```

Guardar: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## 📋 Paso 6: Configurar Nginx

```bash
# Crear configuración
sudo nano /etc/nginx/sites-available/joltcab
```

Pega esto:

```nginx
server {
    listen 80;
    server_name 35.188.51.101 joltcab.net www.joltcab.net;

    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    access_log /var/log/nginx/joltcab_access.log;
    error_log /var/log/nginx/joltcab_error.log;
}
```

Guardar: `Ctrl+O`, `Enter`, `Ctrl+X`

Activar:

```bash
sudo ln -sf /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## 📋 Paso 7: Iniciar la Aplicación

```bash
cd /home/joltcab/app

# Iniciar con PM2
pm2 start ecosystem.config.js

# Ver estado
pm2 status

# Ver logs
pm2 logs --lines 50

# Configurar inicio automático
pm2 startup
# Copiar y ejecutar el comando que muestra

pm2 save
```

---

## 🎉 ¡Listo! Verificar

### Desde el servidor:

```bash
curl http://localhost:3000/admin
```

### Desde tu navegador:

```
http://35.188.51.101/admin
```

Deberías ver la página de login de JoltCab.

---

## 🔄 Actualizaciones Futuras

Para actualizar el código:

### 1. Desde tu máquina local:

```bash
cd /Users/odgmusic/JoltCab_App/joltcab-backend
tar -czf joltcab-backend.tar.gz --exclude='node_modules' --exclude='.git' .
```

### 2. Subir a Google Cloud Storage (más fácil):

```bash
# Crear bucket (solo primera vez)
gsutil mb gs://joltcab-deployments

# Subir
gsutil cp joltcab-backend.tar.gz gs://joltcab-deployments/
```

### 3. En el servidor:

```bash
cd /home/joltcab/app

# Crear backup
tar -czf /home/joltcab/backups/backup-$(date +%Y%m%d-%H%M%S).tar.gz .

# Descargar nueva versión
gsutil cp gs://joltcab-deployments/joltcab-backend.tar.gz /tmp/

# Descomprimir
tar -xzf /tmp/joltcab-backend.tar.gz

# Instalar dependencias
npm install --production

# Reiniciar
pm2 restart joltcab-api
pm2 logs
```

---

## 📊 Comandos Útiles

```bash
# Ver logs en tiempo real
pm2 logs joltcab-api

# Reiniciar aplicación
pm2 restart joltcab-api

# Ver estado
pm2 status

# Monitor de recursos
pm2 monit

# Ver logs de Nginx
sudo tail -f /var/log/nginx/joltcab_error.log

# Verificar MongoDB
mongosh -u joltcab_user -p JoltCab2024Secure joltcab
```

---

## 🔒 Configurar HTTPS (Recomendado)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado (si tienes dominio)
sudo certbot --nginx -d joltcab.net -d www.joltcab.net

# Seguir instrucciones
# El certificado se renovará automáticamente
```

---

## 🆘 Troubleshooting

### Aplicación no inicia:

```bash
pm2 logs --err
pm2 restart joltcab-api
```

### MongoDB no conecta:

```bash
sudo systemctl status mongod
sudo systemctl restart mongod
mongosh -u joltcab_user -p JoltCab2024Secure joltcab
```

### Nginx error:

```bash
sudo nginx -t
sudo systemctl restart nginx
sudo tail -f /var/log/nginx/error.log
```

---

## ✅ Checklist

- [ ] Servidor configurado (Node, MongoDB, PM2, Nginx)
- [ ] MongoDB con usuario y autenticación
- [ ] Código subido y descomprimido
- [ ] Variables de entorno configuradas (.env)
- [ ] Dependencias instaladas
- [ ] Nginx configurado
- [ ] Aplicación iniciada con PM2
- [ ] API respondiendo en http://35.188.51.101

---

¡Tu backend JoltCab está en producción! 🎉
