# ⚡ Inicio Rápido - Google Cloud (15 minutos)

## 🎯 Resumen Ultra Rápido

```bash
1. Crear cuenta Google Cloud → $300 gratis
2. Crear VM e2-medium → 2 CPU, 4GB RAM
3. Ejecutar script de instalación → 5 minutos
4. Subir código → 2 minutos
5. Iniciar con PM2 → 1 minuto
✅ ¡Listo!
```

---

## 📝 Checklist Rápido

### Antes de Empezar
- [ ] Cuenta de Google
- [ ] Tarjeta de crédito/débito (para verificación, no se cobra)
- [ ] 15 minutos de tiempo

### Pasos
- [ ] Crear cuenta Google Cloud
- [ ] Crear proyecto "joltcab-backend"
- [ ] Crear VM e2-medium en us-central1
- [ ] Configurar firewall (puerto 5003)
- [ ] Conectar por SSH
- [ ] Ejecutar script de instalación
- [ ] Subir código
- [ ] Configurar .env
- [ ] Ejecutar seed de SMS
- [ ] Iniciar con PM2
- [ ] Probar API

---

## 🚀 Comandos Rápidos

### En tu Máquina Local

```bash
# 1. Preparar código
cd /Users/odgmusic/Project_JoltCab/backend
tar -czf joltcab-backend.tar.gz --exclude='node_modules' --exclude='.git' .

# 2. Subir a Google Cloud (después de crear VM)
gcloud compute scp deploy/aws_setup.sh joltcab-backend:~ --zone=us-central1-a
gcloud compute scp joltcab-backend.tar.gz joltcab-backend:/tmp/ --zone=us-central1-a

# 3. Conectar
gcloud compute ssh joltcab-backend --zone=us-central1-a
```

### En la VM (Google Cloud)

```bash
# 1. Instalar todo
chmod +x aws_setup.sh && ./aws_setup.sh

# 2. Preparar aplicación
sudo mkdir -p /home/joltcab/app
sudo chown -R $USER:$USER /home/joltcab
cd /home/joltcab/app
tar -xzf /tmp/joltcab-backend.tar.gz
npm install --production

# 3. Configurar MongoDB
mongosh
use joltcab
db.createUser({
  user: "joltcab_user",
  pwd: "JoltCab2024!Secure",
  roles: [{ role: "readWrite", db: "joltcab" }]
})
exit

# 4. Configurar .env
nano .env
# Copiar contenido de deploy/.env.production
# Cambiar MONGODB_URI y SESSION_SECRET
# Guardar: Ctrl+O, Enter, Ctrl+X

# 5. Seed de datos
node seed_sms_templates.js

# 6. Configurar Nginx
sudo cp deploy/nginx_config.conf /etc/nginx/sites-available/joltcab
sudo nano /etc/nginx/sites-available/joltcab
# Cambiar server_name por tu IP
sudo ln -s /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

# 7. Iniciar aplicación
mkdir -p /home/joltcab/logs
pm2 start deploy/pm2_config.json
pm2 startup
# Ejecutar el comando que te muestra
pm2 save

# 8. Verificar
pm2 status
curl http://localhost/admin
```

---

## 🔍 Verificación Rápida

```bash
# ¿Todo funciona?
pm2 status                    # Debe mostrar: online
sudo systemctl status mongod  # Debe mostrar: active
sudo systemctl status nginx   # Debe mostrar: active

# Obtener IP
curl ifconfig.me

# Probar desde navegador
http://TU_IP/admin
```

---

## 💡 Tips Rápidos

1. **Guardar IP**: Anota tu IP externa, la necesitarás
2. **Logs**: `pm2 logs` para ver errores
3. **Reiniciar**: `pm2 restart joltcab-api` si algo falla
4. **Firewall**: Asegúrate de abrir puerto 5003 en Google Cloud
5. **Créditos**: Revisa tu saldo en Facturación

---

## 🆘 Problemas Comunes

| Problema | Solución |
|----------|----------|
| No puedo conectar por SSH | Verifica firewall en Google Cloud |
| API no responde | `pm2 restart joltcab-api` |
| MongoDB error | `sudo systemctl restart mongod` |
| Nginx error | `sudo nginx -t && sudo systemctl restart nginx` |
| Puerto 5003 bloqueado | Verifica regla de firewall en Google Cloud |

---

## 📞 ¿Necesitas Ayuda?

Consulta la guía completa: `GOOGLE_CLOUD_SETUP.md`

---

## ✅ Resultado Final

Después de estos pasos tendrás:
- ✅ Backend corriendo en Google Cloud
- ✅ MongoDB local funcionando
- ✅ Redis local funcionando
- ✅ Nginx como reverse proxy
- ✅ PM2 gestionando 4 instancias
- ✅ API accesible desde internet
- ✅ $300 créditos gratis por 90 días

**Costo después de créditos**: ~$35/mes
**Capacidad**: 1,000-5,000 usuarios concurrentes

🎉 ¡Tu backend está en producción!
