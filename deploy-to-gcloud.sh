#!/bin/bash

# Script de despliegue para Google Cloud
# JoltCab Backend

set -e

echo "🚀 Iniciando despliegue de JoltCab Backend a Google Cloud..."

# Variables
VM_NAME="joltcab-backend"
ZONE="us-central1-a"
APP_DIR="/home/joltcab/app"
BACKUP_DIR="/home/joltcab/backups"

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}📦 Paso 1: Preparando código...${NC}"
# Crear archivo comprimido excluyendo archivos innecesarios
tar -czf joltcab-backend.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='logs' \
  --exclude='*.log' \
  --exclude='.DS_Store' \
  --exclude='deploy-to-gcloud.sh' \
  --exclude='joltcab-backend.tar.gz' \
  .

echo -e "${GREEN}✅ Código empaquetado${NC}"

echo -e "${YELLOW}📤 Paso 2: Subiendo a Google Cloud...${NC}"
gcloud compute scp joltcab-backend.tar.gz ${VM_NAME}:/tmp/ --zone=${ZONE}

echo -e "${GREEN}✅ Código subido${NC}"

echo -e "${YELLOW}🔧 Paso 3: Desplegando en el servidor...${NC}"
gcloud compute ssh ${VM_NAME} --zone=${ZONE} --command="
set -e

echo '📦 Creando backup...'
if [ -d ${APP_DIR} ]; then
    sudo mkdir -p ${BACKUP_DIR}
    sudo tar -czf ${BACKUP_DIR}/backup-\$(date +%Y%m%d-%H%M%S).tar.gz -C ${APP_DIR} . 2>/dev/null || true
fi

echo '📂 Preparando directorio...'
sudo mkdir -p ${APP_DIR}
sudo chown -R \$USER:\$USER ${APP_DIR}

echo '📦 Descomprimiendo código...'
cd ${APP_DIR}
tar -xzf /tmp/joltcab-backend.tar.gz

echo '📚 Instalando dependencias...'
npm install --production --silent

echo '🔄 Reiniciando aplicación...'
pm2 restart joltcab-api || pm2 start server.js --name joltcab-api -i max

echo '✅ Despliegue completado'
pm2 status
"

echo -e "${GREEN}✅ Despliegue completado exitosamente${NC}"
echo ""
echo "🌐 Tu backend está disponible en:"
echo "   http://35.188.51.101"
echo "   http://joltcab.net (si el DNS está configurado)"
echo ""
echo "📊 Para ver logs:"
echo "   gcloud compute ssh ${VM_NAME} --zone=${ZONE} --command='pm2 logs'"

# Limpiar archivo temporal
rm joltcab-backend.tar.gz
