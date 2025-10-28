# 🛡️ Sistema Anti-Spam - JoltCab

## 📋 Resumen

Se ha implementado un sistema completo de protección anti-spam para prevenir registros fraudulentos y contenido malicioso en JoltCab.

## 🚨 Problema Detectado

Se detectó un registro spam con las siguientes características:

```
$3,222 credit available! Confirm your transaction here: 
http://motorolapromocionesmm.com/index.php?voim49
hs=b0315b347b3b7d23de2ce54ccf35d8ea
```

**Características del spam:**
- ✅ URLs sospechosas
- ✅ Menciones de dinero/crédito
- ✅ Hashes extraños
- ✅ Caracteres especiales repetidos (`***`, `ххх`)
- ✅ Texto excesivamente largo

---

## 🔒 Solución Implementada

### 1. Middleware Anti-Spam (`app/middleware/anti-spam.js`)

**Validaciones implementadas:**

#### A) Límites de Longitud
- **Mínimo:** 2 caracteres
- **Máximo:** 50 caracteres
- **Palabras máximas:** 4 palabras por nombre

#### B) Detección de Patrones Spam

| Patrón | Descripción | Ejemplo Bloqueado |
|--------|-------------|-------------------|
| **URLs** | Detecta dominios y enlaces | `http://spam.com`, `www.fake.net` |
| **Dinero** | Menciones de crédito/dinero | `$3,222 credit`, `free money` |
| **Hashes** | Códigos sospechosos | `hs=b0315b347b3b7d23de2ce54ccf35d8ea` |
| **Caracteres repetidos** | Símbolos excesivos | `***`, `ххх`, `_____` |
| **Palabras spam** | Términos prohibidos | `click here`, `confirm`, `winner` |
| **Teléfonos** | Números en nombres | `+1234567890` |
| **Emails** | Direcciones en nombres | `spam@fake.com` |
| **HTML/Scripts** | Código malicioso | `<script>`, `onclick=` |
| **Caracteres especiales** | Exceso de símbolos | `!@#$%^&*()` |

#### C) Validación de Emails
- Formato válido requerido
- Bloqueo de dominios temporales: `tempmail`, `throwaway`, `guerrillamail`, `10minutemail`

---

## 📍 Rutas Protegidas

### API Moderna
```javascript
POST /api/auth/register
```
✅ Middleware aplicado + Sanitización de nombres

### API Legacy
```javascript
POST /userregister        // Usuarios
POST /providerregister    // Conductores/Providers
```
✅ Middleware aplicado en todas las rutas de registro

---

## 🧹 Función de Sanitización

La función `sanitizeName()` limpia automáticamente:
- ✅ Espacios múltiples → un solo espacio
- ✅ Caracteres especiales no permitidos
- ✅ Limita longitud máxima
- ✅ Preserva acentos y caracteres latinos

**Ejemplo:**
```javascript
Input:  "*** $3,222 credit *** http://spam.com"
Output: "credit"  // Limpiado y seguro
```

---

## 🔍 Logs y Monitoreo

### Registro Bloqueado
```
🚫 SPAM DETECTED - First Name: "*** $3,222 credit ***" 
   Reason: El nombre contiene URLs o dominios web
```

### Registro Exitoso
```
✅ Anti-spam validation passed for: Juan Pérez
```

---

## 📊 Respuestas de Error

Cuando se detecta spam, el usuario recibe:

```json
{
  "success": false,
  "error_code": "INVALID_NAME",
  "message": "Nombre inválido: El nombre contiene URLs o dominios web"
}
```

**Códigos de error:**
- `INVALID_NAME` - Nombre/apellido contiene spam
- `INVALID_EMAIL` - Email inválido o temporal

---

## 🧪 Ejemplos de Validación

### ✅ Nombres Válidos
```javascript
"Juan"                    // ✅ Simple
"María García"            // ✅ Con acento
"José Luis"               // ✅ Nombre compuesto
"O'Connor"                // ✅ Con apóstrofe
```

### ❌ Nombres Bloqueados
```javascript
"*** $3,222 credit ***"                          // ❌ Dinero + símbolos
"Click here http://spam.com"                     // ❌ URL
"hs=b0315b347b3b7d23de2ce54ccf35d8ea"           // ❌ Hash
"ххх"                                            // ❌ Caracteres repetidos
"Confirm your account winner!!!"                 // ❌ Palabras spam
"+1234567890"                                    // ❌ Teléfono
"spam@fake.com"                                  // ❌ Email
"<script>alert('xss')</script>"                  // ❌ HTML/Script
"!@#$%^&*()"                                     // ❌ Símbolos excesivos
"A"                                              // ❌ Muy corto
"Este es un nombre extremadamente largo..."      // ❌ Muy largo (>50)
```

---

## 🔧 Configuración

### Ajustar Límites

Editar en `/app/middleware/anti-spam.js`:

```javascript
const NAME_LIMITS = {
    MIN_LENGTH: 2,      // Cambiar mínimo
    MAX_LENGTH: 50,     // Cambiar máximo
    MAX_WORDS: 4        // Cambiar palabras máximas
};
```

### Agregar Patrones Personalizados

```javascript
const SPAM_PATTERNS = {
    // Agregar nuevo patrón
    customPattern: /tu_regex_aqui/gi
};
```

---

## 🚀 Uso en Nuevas Rutas

Para proteger una nueva ruta de registro:

```javascript
const { antiSpamValidation } = require('../middleware/anti-spam');

// Aplicar middleware
app.route('/nueva_ruta_registro').post(antiSpamValidation, controller.metodo);
```

Para sanitizar nombres en controladores:

```javascript
const { sanitizeName } = require('../middleware/anti-spam');

const cleanName = sanitizeName(req.body.name);
```

---

## 📈 Beneficios

1. **Seguridad:** Previene inyección de código y XSS
2. **Calidad de datos:** Nombres limpios y consistentes
3. **Prevención de fraude:** Bloquea registros spam automáticos
4. **Experiencia de usuario:** Mensajes claros de error
5. **Mantenibilidad:** Sistema centralizado y fácil de actualizar

---

## 🔄 Actualizaciones Futuras

### Mejoras Sugeridas:
- [ ] Rate limiting por IP (prevenir registros masivos)
- [ ] Captcha para registros sospechosos
- [ ] Blacklist de IPs conocidas por spam
- [ ] Machine Learning para detectar patrones nuevos
- [ ] Logs centralizados para análisis de spam
- [ ] Dashboard de métricas de spam bloqueado

---

## 📞 Soporte

Si necesitas ajustar las validaciones o agregar nuevos patrones:

1. Edita `/app/middleware/anti-spam.js`
2. Reinicia el servidor
3. Verifica logs en consola

**Archivo principal:** `/app/middleware/anti-spam.js`

---

## ✅ Checklist de Implementación

- [x] Middleware anti-spam creado
- [x] Aplicado a `/api/auth/register`
- [x] Aplicado a `/userregister`
- [x] Aplicado a `/providerregister`
- [x] Función de sanitización implementada
- [x] Validación de emails temporales
- [x] Logs de detección configurados
- [x] Documentación completa

**Estado:** ✅ Sistema Anti-Spam Completamente Implementado

---

## 🎯 Resultado

El sistema ahora **bloquea automáticamente** registros como:

```
❌ BLOQUEADO:
"*** $3,222 credit available! Confirm your transaction here: 
http://motorolapromocionesmm.com/index.php?voim49 
hs=b0315b347b3b7d23de2ce54ccf35d8ea***"

Razón: El nombre contiene URLs o dominios web
```

✅ **JoltCab está protegido contra spam en registros**
