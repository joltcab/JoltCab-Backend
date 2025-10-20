#!/bin/bash

# Script de configuración inicial del servidor
# Ejecutar una sola vez en el servidor nuevo

set -e

echo "🚀 Configurando servidor JoltCab Backend..."

# Actualizar sistema
echo "📦 Actualizando sistema..."
sudo apt update
sudo apt upgrade -y

# Instalar Node.js 18.x
echo "📦 Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar MongoDB
echo "📦 Instalando MongoDB..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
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

# Configurar MongoDB
echo "🔐 Configurando MongoDB..."
mongosh <<EOF
use joltcab
db.createUser({
  user: "joltcab_user",
  pwd: "JoltCab2024Secure",
  roles: [
    { role: "readWrite", db: "joltcab" },
    { role: "dbAdmin", db: "joltcab" }
  ]
})
exit
EOF

# Habilitar autenticación en MongoDB
sudo sed -i 's/#security:/security:\n  authorization: enabled/' /etc/mongod.conf
sudo systemctl restart mongod

# Configurar Nginx
echo "🌐 Configurando Nginx..."
sudo tee /etc/nginx/sites-available/joltcab > /dev/null <<'NGINX'
server {
    listen 80;
    server_name joltcab.net www.joltcab.net 35.188.51.101;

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

    # Socket.IO
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    access_log /var/log/nginx/joltcab_access.log;
    error_log /var/log/nginx/joltcab_error.log;
}
NGINX

# Activar sitio
sudo ln -sf /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

# Configurar PM2 para inicio automático
pm2 startup systemd -u $USER --hp /home/$USER
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER

# Configurar firewall
echo "🔒 Configurando firewall..."
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

echo "✅ Servidor configurado exitosamente!"
echo ""
echo "📝 Próximos pasos:"
echo "1. Subir el código con: ./deploy-to-gcloud.sh"
echo "2. Configurar variables de entorno en /home/joltcab/app/.env"
echo "3. Configurar Firebase credentials en /home/joltcab/app/serviceAccountKey.json"
echo ""
echo "🔐 Credenciales MongoDB:"
echo "   Usuario: joltcab_user"
echo "   Password: JoltCab2024Secure"
echo "   Database: joltcab"
