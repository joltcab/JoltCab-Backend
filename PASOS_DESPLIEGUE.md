# 🚀 Pasos para Desplegar JoltCab Backend AHORA

## ✅ Preparación Completada
- ✅ Código empaquetado: `joltcab-backend.tar.gz` (127MB)
- ✅ Scripts listos
- ✅ VM corriendo: `joltcab-backend` (35.188.51.101)

---

## 📋 PASO 1: Conectar al Servidor

1. **Abre tu navegador** y ve a:
   ```
   https://console.cloud.google.com/compute/instances?project=joltcab-9cdde
   ```

2. **Busca tu VM:** `joltcab-backend`

3. **Click en el botón SSH** (columna "Conectar")
   - Se abrirá una terminal negra en el navegador
   - Espera 10-20 segundos a que cargue

4. **Verás algo como:**
   ```
   odgmusic@joltcab-backend:~$
   ```

✅ **¡Estás conectado!**

---

## 📋 PASO 2: Instalar Software Base

**Copia y pega este comando completo** en la terminal SSH:

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && \
sudo apt update && sudo apt install -y nodejs mongodb-org nginx && \
sudo npm install -g pm2 && \
sudo mkdir -p /home/joltcab/{app,logs,backups} && \
sudo chown -R $USER:$USER /home/joltcab && \
echo "✅ Instalación completada!"
```

**Presiona Enter** y espera 5-10 minutos.

Verás muchos mensajes, es normal. Al final debe decir: `✅ Instalación completada!`

---

## 📋 PASO 3: Configurar MongoDB

**Copia y pega estos comandos uno por uno:**

### 3.1 Crear usuario de base de datos:

```bash
mongosh <<'EOF'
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
```

### 3.2 Habilitar autenticación:

```bash
echo 'security:
  authorization: enabled' | sudo tee -a /etc/mongod.conf && \
sudo systemctl restart mongod && \
echo "✅ MongoDB configurado!"
```

---

## 📋 PASO 4: Subir el Código

### Opción A: Usando Google Cloud Storage (RECOMENDADO)

**En tu máquina local (nueva terminal):**

sh
cd /Users/odgmusic/JoltCab_App/joltcab-backend

# Crear bucket (solo primera vez)
gsutil mb -p joltcab-9cdde gs://joltcab-backend-deploy || true

# Subir código
gsutil cp joltcab-backend.tar.gz gs://joltcab-backend-deploy/

echo "✅ Código subido!"
```

**De vuelta en la terminal SSH:**

```bash
# Descargar código
gsutil cp gs://joltcab-backend-deploy/joltcab-backend.tar.gz /tmp/

# Descomprimir
cd /home/joltcab/app
tar -xzf /tmp/joltcab-backend.tar.gz

echo "✅ Código descomprimido!"
```

### Opción B: Subir directamente (si Opción A no funciona)

**En tu máquina local:**

```bash
cd /Users/odgmusic/JoltCab_App/joltcab-backend
```ba
# Intentar subir directamente
gcloud compute scp joltcab-backend.tar.gz joltcab-backend:/tmp/ \
  --zone=us-central1-a \
  --project=joltcab-9cdde
```

Si pide configurar SSH, sigue las instrucciones.

---

## 📋 PASO 5: Configurar Variables de Entorno

**En la terminal SSH:**

```bash
cd /home/joltcab/app

cat > .env <<'EOF'
NODE_ENV=production
PORT=3000

MONGODB_URI=mongodb://joltcab_user:JoltCab2024Secure@localhost:27017/joltcab
DATABASE_URL=mongodb://joltcab_user:JoltCab2024Secure@localhost:27017/joltcab

SESSION_SECRET=joltcab_secret_super_seguro_123456789
JWT_SECRET=joltcab_jwt_secret_987654321

OPENAI_API_KEY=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

USE_REDIS=false
EOF

echo "✅ Variables de entorno configuradas!"
```

---

## 📋 PASO 6: Instalar Dependencias

```bash
cd /home/joltcab/app
npm install --production

# Esto tomará 3-5 minutos
```

---

## 📋 PASO 7: Configurar Nginx

```bash
sudo tee /etc/nginx/sites-available/joltcab > /dev/null <<'EOF'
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
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

echo "✅ Nginx configurado!"
```

---

## 📋 PASO 8: Iniciar la Aplicación

```bash
cd /home/joltcab/app

# Iniciar con PM2
pm2 start ecosystem.config.js

# Ver estado
pm2 status

# Ver logs
pm2 logs --lines 20

# Configurar inicio automático
pm2 startup
# Copiar y ejecutar el comando que muestra

pm2 save
```

---

## 🎉 PASO 9: Verificar que Funciona

### En la terminal SSH:

```bash
curl http://localhost:3000/admin
```

Deberías ver HTML.

### En tu navegador:

```
http://35.188.51.101/admin
```

**Deberías ver la página de login de JoltCab!** 🎉

---

## 📊 Comandos Útiles

```bash
# Ver logs en tiempo real
pm2 logs joltcab-api

# Reiniciar aplicación
pm2 restart joltcab-api

# Ver estado
pm2 status

# Ver logs de errores de Nginx
sudo tail -f /var/log/nginx/error.log
```

---

## 🆘 Si Algo Sale Mal

### MongoDB no conecta:

```bash
sudo systemctl status mongod
sudo systemctl restart mongod
```

### Aplicación no inicia:

```bash
cd /home/joltcab/app
pm2 logs --err
pm2 restart joltcab-api
```

### Nginx error:

```bash
sudo nginx -t
sudo systemctl restart nginx
```

---

## ✅ Checklist Final

- [ ] Conectado a la VM por SSH
- [ ] Software instalado (Node, MongoDB, PM2, Nginx)
- [ ] MongoDB configurado con usuario
- [ ] Código subido y descomprimido
- [ ] Variables de entorno configuradas
- [ ] Dependencias instaladas
- [ ] Nginx configurado
- [ ] Aplicación iniciada con PM2
- [ ] API respondiendo en http://35.188.51.101/admin

---

¡Tu backend está en producción! 🚀

**URL:** http://35.188.51.101/admin
