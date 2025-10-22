#!/bin/bash

# Script de Exportación Completa del Backend JoltCab
# Para Base44 - Modernización

echo "🚀 Iniciando exportación del backend JoltCab..."

# Crear directorio de exportación
EXPORT_DIR="joltcab-backend-export-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$EXPORT_DIR"

echo "📁 Directorio de exportación: $EXPORT_DIR"

# Copiar documentación de Base44
echo "📚 Copiando documentación para Base44..."
cp -r docs_base44 "$EXPORT_DIR/"

# Modelos
echo "📊 Exportando modelos..."
mkdir -p "$EXPORT_DIR/code/models"
cp -r app/models/*.js "$EXPORT_DIR/code/models/" 2>/dev/null || true

# Controladores
echo "🎮 Exportando controladores..."
mkdir -p "$EXPORT_DIR/code/controllers"
cp -r app/controllers/*.js "$EXPORT_DIR/code/controllers/" 2>/dev/null || true
mkdir -p "$EXPORT_DIR/code/controllers/admin"
cp -r app/admin_controllers/*.js "$EXPORT_DIR/code/controllers/admin/" 2>/dev/null || true

# Rutas
echo "🛣️  Exportando rutas..."
mkdir -p "$EXPORT_DIR/code/routes"
cp -r app/routes/*.js "$EXPORT_DIR/code/routes/" 2>/dev/null || true
mkdir -p "$EXPORT_DIR/code/routes/admin"
cp -r app/admin_routes/*.js "$EXPORT_DIR/code/routes/admin/" 2>/dev/null || true

# Configuración
echo "⚙️  Exportando configuración..."
mkdir -p "$EXPORT_DIR/code/config"
cp -r config/*.js "$EXPORT_DIR/code/config/" 2>/dev/null || true
cp .env.example "$EXPORT_DIR/code/" 2>/dev/null || true
cp package.json "$EXPORT_DIR/code/" 2>/dev/null || true
cp server.js "$EXPORT_DIR/code/" 2>/dev/null || true

# Scripts
echo "📜 Exportando scripts..."
mkdir -p "$EXPORT_DIR/code/scripts"
cp -r scripts/*.js "$EXPORT_DIR/code/scripts/" 2>/dev/null || true

# Crear README principal
cat > "$EXPORT_DIR/README.md" << 'README'
# 📦 EXPORTACIÓN COMPLETA - JOLTCAB BACKEND

## 📅 Fecha de Exportación
$(date +"%Y-%m-%d %H:%M:%S")

## 📂 Estructura

```
joltcab-backend-export/
├── README.md (este archivo)
├── docs_base44/                    # 📚 DOCUMENTACIÓN COMPLETA
│   ├── 00_INDICE_GENERAL.md       # Índice de toda la documentación
│   ├── 01_ARQUITECTURA_GENERAL.md # Arquitectura del proyecto
│   ├── 02_MODELOS_COMPLETOS.md    # Todos los modelos de datos
│   ├── 03_RUTAS_API.md            # Mapeo completo de endpoints
│   ├── 04_CONTROLADORES.md        # Lógica de negocio
│   ├── 05_FLUJOS_NEGOCIO.md       # Flujos principales
│   ├── 06_INTEGRACIONES.md        # APIs externas
│   ├── 10_MODERNIZACION.md        # Guía de modernización
│   └── 11_SCRIPT_EXPORTACION.md   # Este script
│
└── code/                           # 💻 CÓDIGO FUENTE
    ├── models/                     # 49 modelos MongoDB
    ├── controllers/                # 83 controladores
    ├── routes/                     # 77 archivos de rutas
    ├── config/                     # Configuración
    ├── scripts/                    # Scripts de utilidad
    ├── package.json                # Dependencias
    └── server.js                   # Punto de entrada
```

## 🎯 CÓMO USAR ESTA DOCUMENTACIÓN

### Paso 1: Leer la Documentación
1. Empieza con `docs_base44/00_INDICE_GENERAL.md`
2. Lee en orden los documentos del 01 al 06
3. Revisa la guía de modernización (10_MODERNIZACION.md)

### Paso 2: Analizar el Código
1. Revisa los modelos en `code/models/`
2. Estudia los controladores en `code/controllers/`
3. Analiza las rutas en `code/routes/`

### Paso 3: Planificar Modernización
1. Usa la guía en `10_MODERNIZACION.md`
2. Prioriza según el roadmap propuesto
3. Implementa fase por fase

## 📊 Estadísticas del Proyecto

- **Modelos de Datos**: 49
- **Controladores**: 83
- **Rutas API**: 77
- **Líneas de Código**: ~50,000+
- **Dependencias**: 70+
- **Endpoints**: 150+

## 🔑 Tecnologías Principales

- Node.js v20+
- Express.js v4.21
- MongoDB + Mongoose v6.13
- Socket.IO v4.8
- Redis v4.7
- Firebase Admin SDK
- Stripe v17.5
- Twilio v5.3
- Google Maps API
- OpenAI v6.3

## 📞 Contacto

Para dudas sobre esta documentación o el código, contactar al equipo de desarrollo.

---

**Creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
README

# Comprimir todo
echo "📦 Comprimiendo exportación..."
tar -czf "${EXPORT_DIR}.tar.gz" "$EXPORT_DIR"

echo ""
echo "✅ ¡Exportación completada exitosamente!"
echo ""
echo "📁 Directorio: $EXPORT_DIR"
echo "📦 Archivo: ${EXPORT_DIR}.tar.gz"
echo ""
echo "📊 Tamaño:"
du -sh "$EXPORT_DIR" 2>/dev/null || echo "Directorio creado"
du -sh "${EXPORT_DIR}.tar.gz" 2>/dev/null || echo "Archivo comprimido creado"
echo ""
echo "🎉 Listo para enviar a Base44!"
echo ""
echo "📋 Contenido:"
echo "   - 11 documentos de arquitectura y guías"
echo "   - Todo el código fuente organizado"
echo "   - Scripts de utilidad"
echo "   - Guía de modernización completa"
