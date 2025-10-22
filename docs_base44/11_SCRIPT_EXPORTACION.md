# 📦 SCRIPT DE EXPORTACIÓN DE CÓDIGO

## 🎯 Objetivo

Exportar todo el código del backend de JoltCab en un formato organizado para que Base44 pueda analizarlo completamente.

---

## 📜 SCRIPT COMPLETO

Guarda este script como `export-backend.sh` en la raíz del proyecto:

```bash
#!/bin/bash

# Script de Exportación Completa del Backend JoltCab
# Para Base44 - Modernización

echo "🚀 Iniciando exportación del backend JoltCab..."

# Crear directorio de exportación
EXPORT_DIR="joltcab-backend-export-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$EXPORT_DIR"

echo "📁 Directorio de exportación: $EXPORT_DIR"

# ============================================
# 1. ESTRUCTURA DEL PROYECTO
# ============================================
echo "📊 Generando estructura del proyecto..."

tree -L 4 -I 'node_modules|.git|public|data' > "$EXPORT_DIR/00_ESTRUCTURA.txt"

# ============================================
# 2. MODELOS
# ============================================
echo "📊 Exportando modelos..."

mkdir -p "$EXPORT_DIR/01_MODELS"
cp -r app/models/*.js "$EXPORT_DIR/01_MODELS/"

# Crear índice de modelos
echo "# MODELOS DE DATOS" > "$EXPORT_DIR/01_MODELS/README.md"
echo "" >> "$EXPORT_DIR/01_MODELS/README.md"
echo "Total de modelos: $(ls -1 app/models/*.js | wc -l)" >> "$EXPORT_DIR/01_MODELS/README.md"
echo "" >> "$EXPORT_DIR/01_MODELS/README.md"
echo "## Lista de Modelos:" >> "$EXPORT_DIR/01_MODELS/README.md"
ls -1 app/models/*.js | xargs -n 1 basename >> "$EXPORT_DIR/01_MODELS/README.md"

# ============================================
# 3. CONTROLADORES
# ============================================
echo "🎮 Exportando controladores..."

mkdir -p "$EXPORT_DIR/02_CONTROLLERS"
cp -r app/controllers/*.js "$EXPORT_DIR/02_CONTROLLERS/"
cp -r app/admin_controllers/*.js "$EXPORT_DIR/02_CONTROLLERS/admin/"
cp -r app/user_controllers/*.js "$EXPORT_DIR/02_CONTROLLERS/user/"
cp -r app/provider_controllers/*.js "$EXPORT_DIR/02_CONTROLLERS/provider/"

# Crear índice de controladores
echo "# CONTROLADORES" > "$EXPORT_DIR/02_CONTROLLERS/README.md"
echo "" >> "$EXPORT_DIR/02_CONTROLLERS/README.md"
echo "## Principales: $(ls -1 app/controllers/*.js | wc -l)" >> "$EXPORT_DIR/02_CONTROLLERS/README.md"
echo "## Admin: $(ls -1 app/admin_controllers/*.js | wc -l)" >> "$EXPORT_DIR/02_CONTROLLERS/README.md"
echo "## User: $(ls -1 app/user_controllers/*.js | wc -l)" >> "$EXPORT_DIR/02_CONTROLLERS/README.md"
echo "## Provider: $(ls -1 app/provider_controllers/*.js | wc -l)" >> "$EXPORT_DIR/02_CONTROLLERS/README.md"

# ============================================
# 4. RUTAS
# ============================================
echo "🛣️  Exportando rutas..."

mkdir -p "$EXPORT_DIR/03_ROUTES"
cp -r app/routes/*.js "$EXPORT_DIR/03_ROUTES/"
cp -r app/admin_routes/*.js "$EXPORT_DIR/03_ROUTES/admin/"
cp -r app/user_routes/*.js "$EXPORT_DIR/03_ROUTES/user/"
cp -r app/provider_routes/*.js "$EXPORT_DIR/03_ROUTES/provider/"

# ============================================
# 5. CONFIGURACIÓN
# ============================================
echo "⚙️  Exportando configuración..."

mkdir -p "$EXPORT_DIR/04_CONFIG"
cp -r config/*.js "$EXPORT_DIR/04_CONFIG/"
cp .env.example "$EXPORT_DIR/04_CONFIG/"
cp package.json "$EXPORT_DIR/04_CONFIG/"
cp server.js "$EXPORT_DIR/04_CONFIG/"

# ============================================
# 6. SERVICIOS Y MIDDLEWARE
# ============================================
echo "🔧 Exportando servicios y middleware..."

mkdir -p "$EXPORT_DIR/05_SERVICES"
cp -r app/services/*.js "$EXPORT_DIR/05_SERVICES/" 2>/dev/null || true
cp -r app/middleware/*.js "$EXPORT_DIR/05_SERVICES/middleware/" 2>/dev/null || true
cp -r app/helpers/*.js "$EXPORT_DIR/05_SERVICES/helpers/" 2>/dev/null || true

# ============================================
# 7. SCRIPTS
# ============================================
echo "📜 Exportando scripts..."

mkdir -p "$EXPORT_DIR/06_SCRIPTS"
cp -r scripts/*.js "$EXPORT_DIR/06_SCRIPTS/"

# ============================================
# 8. DOCUMENTACIÓN EXISTENTE
# ============================================
echo "📚 Exportando documentación..."

mkdir -p "$EXPORT_DIR/07_DOCS"
cp -r docs/*.md "$EXPORT_DIR/07_DOCS/" 2>/dev/null || true
cp *.md "$EXPORT_DIR/07_DOCS/" 2>/dev/null || true

# ============================================
# 9. ANÁLISIS DE CÓDIGO
# ============================================
echo "🔍 Generando análisis de código..."

mkdir -p "$EXPORT_DIR/08_ANALYSIS"

# Contar líneas de código
echo "# ANÁLISIS DE CÓDIGO" > "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "## Líneas de Código por Tipo" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "### Modelos:" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
find app/models -name "*.js" -exec wc -l {} + | tail -1 >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "### Controladores:" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
find app/controllers app/admin_controllers app/user_controllers app/provider_controllers -name "*.js" -exec wc -l {} + | tail -1 >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "### Rutas:" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
find app/routes app/admin_routes app/user_routes app/provider_routes -name "*.js" -exec wc -l {} + | tail -1 >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"

# Listar dependencias
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "## Dependencias" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "\`\`\`json" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
cat package.json | jq '.dependencies' >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "\`\`\`" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"

# Buscar TODOs y FIXMEs
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "## TODOs y FIXMEs" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/code-stats.md"
grep -rn "TODO\|FIXME" app/ --include="*.js" > "$EXPORT_DIR/08_ANALYSIS/todos.txt" 2>/dev/null || echo "No TODOs found"

# ============================================
# 10. MAPEO DE ENDPOINTS
# ============================================
echo "🗺️  Generando mapeo de endpoints..."

echo "# MAPEO DE ENDPOINTS" > "$EXPORT_DIR/08_ANALYSIS/endpoints.md"
echo "" >> "$EXPORT_DIR/08_ANALYSIS/endpoints.md"

# Extraer rutas de archivos
echo "## API Públicas" >> "$EXPORT_DIR/08_ANALYSIS/endpoints.md"
grep -h "app.route\|app.get\|app.post\|app.put\|app.delete" app/routes/*.js >> "$EXPORT_DIR/08_ANALYSIS/endpoints.md" 2>/dev/null || true

echo "" >> "$EXPORT_DIR/08_ANALYSIS/endpoints.md"
echo "## Rutas de Admin" >> "$EXPORT_DIR/08_ANALYSIS/endpoints.md"
grep -h "app.route\|app.get\|app.post\|app.put\|app.delete" app/admin_routes/*.js >> "$EXPORT_DIR/08_ANALYSIS/endpoints.md" 2>/dev/null || true

# ============================================
# 11. DIAGRAMAS
# ============================================
echo "📊 Generando diagramas..."

mkdir -p "$EXPORT_DIR/09_DIAGRAMS"

# Diagrama de flujo de viaje (Mermaid)
cat > "$EXPORT_DIR/09_DIAGRAMS/trip-flow.mmd" << 'MERMAID'
graph TD
    A[Usuario solicita viaje] --> B[Backend calcula tarifa]
    B --> C[Busca conductores cercanos]
    C --> D{Hay conductores?}
    D -->|Sí| E[Envía request al conductor]
    D -->|No| F[Cancela viaje]
    E --> G{Conductor acepta?}
    G -->|Sí| H[Asigna conductor]
    G -->|No| C
    H --> I[Conductor en camino]
    I --> J[Conductor llega]
    J --> K[Inicia viaje]
    K --> L[Completa viaje]
    L --> M[Procesa pago]
    M --> N[Calificaciones]
MERMAID

# ============================================
# 12. RESUMEN EJECUTIVO
# ============================================
echo "📋 Generando resumen ejecutivo..."

cat > "$EXPORT_DIR/README.md" << 'README'
# 📦 EXPORTACIÓN COMPLETA - JOLTCAB BACKEND

## 📅 Fecha de Exportación
$(date +"%Y-%m-%d %H:%M:%S")

## 📂 Contenido

### 00_ESTRUCTURA.txt
Árbol completo de directorios del proyecto

### 01_MODELS/
Todos los modelos de MongoDB (49 archivos)
- user.js - Modelo de usuarios
- provider.js - Modelo de conductores
- trip.js - Modelo de viajes
- admin.js - Modelo de administradores
- ... y 45 más

### 02_CONTROLLERS/
Todos los controladores con lógica de negocio
- controllers/ - 28 controladores principales
- admin/ - 45 controladores de admin
- user/ - 5 controladores de usuarios web
- provider/ - 3 controladores de conductores web

### 03_ROUTES/
Todas las definiciones de rutas
- routes/ - 25 rutas API públicas
- admin/ - 44 rutas de admin panel
- user/ - 5 rutas de usuarios web
- provider/ - 3 rutas de conductores web

### 04_CONFIG/
Archivos de configuración
- config/*.js - Configuración de Express, MongoDB, Firebase
- .env.example - Template de variables de entorno
- package.json - Dependencias
- server.js - Punto de entrada

### 05_SERVICES/
Servicios y middleware
- services/ - Servicios auxiliares
- middleware/ - Middlewares de autenticación, validación
- helpers/ - Funciones de utilidad

### 06_SCRIPTS/
Scripts de utilidad y migración
- Seed data
- Migraciones
- Utilidades de admin

### 07_DOCS/
Documentación existente del proyecto

### 08_ANALYSIS/
Análisis de código generado
- code-stats.md - Estadísticas de líneas de código
- endpoints.md - Mapeo de todos los endpoints
- todos.txt - Lista de TODOs y FIXMEs

### 09_DIAGRAMS/
Diagramas de flujo en formato Mermaid

## 📊 Estadísticas

- **Modelos**: 49
- **Controladores**: 83
- **Rutas**: 77
- **Líneas de código**: ~50,000+
- **Dependencias**: 70+

## 🚀 Próximos Pasos

1. Revisar estructura del proyecto
2. Analizar modelos de datos
3. Estudiar flujos de negocio
4. Identificar áreas de mejora
5. Planificar modernización

## 📞 Contacto

Para cualquier duda sobre este código, contactar al equipo de desarrollo.
README

# ============================================
# 13. COMPRIMIR TODO
# ============================================
echo "📦 Comprimiendo exportación..."

tar -czf "${EXPORT_DIR}.tar.gz" "$EXPORT_DIR"

echo "✅ Exportación completada!"
echo ""
echo "📁 Directorio: $EXPORT_DIR"
echo "📦 Archivo comprimido: ${EXPORT_DIR}.tar.gz"
echo ""
echo "📊 Tamaño:"
du -sh "$EXPORT_DIR"
du -sh "${EXPORT_DIR}.tar.gz"
echo ""
echo "🎉 Listo para enviar a Base44!"
```

---

## 🚀 CÓMO USAR EL SCRIPT

### 1. Dar permisos de ejecución:
```bash
chmod +x export-backend.sh
```

### 2. Ejecutar:
```bash
./export-backend.sh
```

### 3. Resultado:
Se creará:
- Un directorio `joltcab-backend-export-YYYYMMDD-HHMMSS/`
- Un archivo comprimido `joltcab-backend-export-YYYYMMDD-HHMMSS.tar.gz`

### 4. Enviar a Base44:
```bash
# Subir a Google Drive, Dropbox, o enviar por email
# El archivo .tar.gz contiene todo el código organizado
```

---

## 📋 CHECKLIST DE EXPORTACIÓN

- ✅ Modelos (49 archivos)
- ✅ Controladores (83 archivos)
- ✅ Rutas (77 archivos)
- ✅ Configuración
- ✅ Scripts
- ✅ Documentación
- ✅ Análisis de código
- ✅ Mapeo de endpoints
- ✅ Diagramas
- ✅ README completo

---

## 🔍 SCRIPT ALTERNATIVO (Solo Análisis)

Si solo quieres generar análisis sin copiar archivos:

```bash
#!/bin/bash

echo "🔍 Análisis Rápido del Backend JoltCab"
echo ""

echo "📊 Modelos:"
ls -1 app/models/*.js | wc -l

echo "🎮 Controladores:"
find app/*_controllers -name "*.js" | wc -l

echo "🛣️  Rutas:"
find app/*_routes -name "*.js" | wc -l

echo "📏 Líneas de código:"
find app -name "*.js" -exec wc -l {} + | tail -1

echo "📦 Dependencias:"
cat package.json | jq '.dependencies | keys | length'

echo "🔗 Endpoints:"
grep -rh "app.route\|app.post\|app.get" app/routes app/admin_routes | wc -l
```

---

## 📤 OPCIONES DE ENTREGA

### Opción 1: GitHub Private Repo
```bash
git init
git add .
git commit -m "Export for Base44"
git remote add origin https://github.com/tu-usuario/joltcab-export.git
git push -u origin main
```

### Opción 2: Google Drive
```bash
# Subir el archivo .tar.gz a Google Drive
# Compartir link con Base44
```

### Opción 3: Dropbox/WeTransfer
```bash
# Subir archivo comprimido
# Enviar link de descarga
```

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
