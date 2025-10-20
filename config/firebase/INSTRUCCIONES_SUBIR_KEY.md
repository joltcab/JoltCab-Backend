# 📤 Cómo Subir el Service Account Key a Replit

## 📋 Instrucciones Paso a Paso

### 1️⃣ Descargar el archivo desde Firebase Console

1. Ve a: https://console.firebase.google.com/
2. Selecciona: **joltcab-9cdde**
3. Click en ⚙️ → **Project Settings** → **Service accounts**
4. Click en **"Generate new private key"**
5. Confirma y descarga el archivo JSON
6. Se descargará como: `joltcab-9cdde-firebase-adminsdk-xxxxx.json`

---

### 2️⃣ Subir a Replit (Elige UNA opción)

#### **OPCIÓN A: Subir con el explorador de archivos** (Recomendado)

1. En Replit, mira el panel izquierdo (Files)
2. Navega a la carpeta: `config/firebase/`
3. Click derecho en la carpeta → **Upload file**
4. Selecciona el archivo JSON que descargaste
5. Una vez subido, **RENÓMBRALO** a: `serviceAccountKey.json`

   **Ruta final debe ser:**
   ```
   config/firebase/serviceAccountKey.json
   ```

#### **OPCIÓN B: Crear archivo manualmente**

1. En Replit, crea un nuevo archivo en: `config/firebase/serviceAccountKey.json`
2. Abre el archivo JSON descargado en tu computadora con un editor de texto
3. Copia **TODO** el contenido (debe empezar con `{` y terminar con `}`)
4. Pégalo en el archivo de Replit
5. Guarda (Ctrl+S o Cmd+S)

---

### 3️⃣ Verificar que esté en el lugar correcto

El archivo debe verse así en el árbol de archivos de Replit:

```
📁 config/
   📁 firebase/
      📄 README.md
      📄 serviceAccountKey.json  ← Aquí debe estar
      📄 INSTRUCCIONES_SUBIR_KEY.md (este archivo)
```

---

### 4️⃣ El servidor se reiniciará automáticamente

Una vez que guardes el archivo, Replit reiniciará el servidor automáticamente.

**Verifica en la consola que aparezca:**
```
✓ Firebase Admin SDK initialized successfully
```

---

## ⚠️ MUY IMPORTANTE

Este archivo contiene credenciales sensibles. Por tu seguridad:

- ✅ Ya está en `.gitignore` (no se subirá a Git)
- ❌ **NUNCA** lo compartas públicamente
- ❌ **NUNCA** lo commits a un repositorio
- ✅ Solo existe en tu Repl privado

---

## 🆘 ¿Problemas?

### "No puedo subir el archivo"
- Asegúrate de estar en la carpeta correcta: `config/firebase/`
- Intenta la OPCIÓN B (crear manualmente)

### "El archivo está pero no funciona"
- Verifica que el nombre sea exactamente: `serviceAccountKey.json`
- Verifica que sea un JSON válido (empieza con `{` y termina con `}`)
- Verifica que esté en la ruta: `config/firebase/serviceAccountKey.json`

---

## ✅ Cuando termines

**Avísame** y yo verificaré que todo esté configurado correctamente antes de continuar.
