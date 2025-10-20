#!/bin/bash
# Script de instalación completa para JoltCab Backend
# Copiar y pegar en la terminal SSH de Google Cloud

set -e

echo "🚀 Instalando JoltCab Backend en Google Cloud..."
echo ""

# Actualizar sistema
echo "📦 [1/8] Actualizando sistema..."
sudo apt update -qq && sudo apt upgrade -y -qq

# Instalar Node.js 18.x
echo "📦 [2/8] Instalando Node.js 18.x..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - > /dev/null 2>&1
sudo apt install -y nodejs -qq

# Instalar MongoDB 6.0
echo "📦 [3/8] Instalando MongoDB 6.0..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add - > /dev/null 2>&1
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list > /dev/null
sudo apt update -qq
sudo apt install -y mongodb-org -qq

# Iniciar MongoDB
echo "🔧 [4/8] Configurando MongoDB..."
sudo systemctl start mongod
sudo systemctl enable mongod > /dev/null 2>&1

# Instalar PM2
echo "📦 [5/8] Instalando PM2..."
sudo npm install -g pm2 --silent

# Instalar Nginx
echo "📦 [6/8] Instalando Nginx..."
sudo apt install -y nginx -qq

# Crear directorios
echo "📂 [7/8] Creando directorios..."
sudo mkdir -p /home/joltcab/app
sudo mkdir -p /home/joltcab/logs
sudo mkdir -p /home/joltcab/backups
sudo chown -R $USER:$USER /home/joltcab

# Configurar MongoDB
echo "🔐 [8/8] Configurando base de datos..."
mongosh --quiet <<EOF
use joltcab
db.createUser({
  user: "joltcab_user",
  pwd: "JoltCab2024Secure",
  roles: [
    { role: "readWrite", db: "joltcab" },
    { role: "dbAdmin", db: "joltcab" }
  ]
})
EOF

# Habilitar autenticación
sudo sed -i 's/#security:/security:\n  authorization: enabled/' /etc/mongod.conf
sudo systemctl restart mongod

echo ""
echo "✅ Servidor configurado exitosamente!"
echo ""
echo "📊 Versiones instaladas:"
echo "   Node.js: $(node --version)"
echo "   npm: $(npm --version)"
echo "   MongoDB: $(mongod --version | head -1 | awk '{print $3}')"
echo "   PM2: $(pm2 --version)"
echo ""
echo "🔐 Credenciales MongoDB:"
echo "   Usuario: joltcab_user"
echo "   Password: JoltCab2024Secure"
echo "   Database: joltcab"
echo ""
echo "📝 Próximo paso: Subir el código de la aplicación"
