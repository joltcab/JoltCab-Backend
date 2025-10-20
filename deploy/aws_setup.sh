#!/bin/bash
# Script de instalación para AWS EC2 - JoltCab Backend
# Ubuntu 22.04 LTS

set -e

echo "🚀 Iniciando instalación de JoltCab Backend en AWS..."

# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# 1. Instalar Node.js 18 LTS
echo "📦 Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version
npm --version

# 2. Instalar MongoDB 6.0
echo "🍃 Instalando MongoDB..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
mongod --version

# 3. Instalar Redis
echo "🔴 Instalando Redis..."
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
redis-cli --version

# 4. Instalar PM2 para gestión de procesos
echo "⚙️ Instalando PM2..."
sudo npm install -g pm2

# 5. Instalar Nginx como reverse proxy
echo "🌐 Instalando Nginx..."
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 6. Configurar firewall
echo "🔒 Configurando firewall..."
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw --force enable

# 7. Crear usuario para la aplicación
echo "👤 Creando usuario joltcab..."
sudo useradd -m -s /bin/bash joltcab || true
sudo mkdir -p /home/joltcab/app
sudo chown -R joltcab:joltcab /home/joltcab

echo "✅ Instalación base completada!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Subir código a /home/joltcab/app"
echo "2. Ejecutar: cd /home/joltcab/app && npm install"
echo "3. Configurar variables de entorno"
echo "4. Iniciar con PM2: pm2 start server.js"
