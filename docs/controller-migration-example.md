# Ejemplo de Migración de Controlador: MongoDB → PostgreSQL

Este documento muestra cómo migrar controladores de Mongoose/MongoDB a Drizzle/PostgreSQL usando las funciones helper de `db/auth-helpers.ts`.

## 📋 Patrón General

### Antes (MongoDB/Mongoose)
```javascript
const User = require('../models/user');

// Buscar por email
User.findOne({ email: email }).then((user) => {
  if (user) {
    // Usuario encontrado
  }
});

// Buscar por teléfono
User.findOne({ 
  phone: phone, 
  country_phone_code: countryCode 
}).then((user) => {
  // ...
});

// Crear usuario
const newUser = new User({
  email: email,
  phone: phone,
  first_name: firstName,
  // ...
});
await newUser.save();
```

### Después (PostgreSQL/Drizzle)
```javascript
const { 
  findUserByEmail, 
  findUserByPhone, 
  createUser,
  generateUniqueId 
} = require('../db/auth-helpers');

// Buscar por email
const user = await findUserByEmail(email);
if (user) {
  // Usuario encontrado
}

// Buscar por teléfono
const user = await findUserByPhone(phone, countryCode);

// Crear usuario
const uniqueId = await generateUniqueId('user');
const newUser = await createUser({
  uniqueId,
  email,
  phone,
  firstName,
  // ...
});
```

## 🔐 Ejemplo Completo: Registro de Usuario

### Antes (MongoDB)
```javascript
exports.user_register_post = function (req, res, next) {
  const email = ((req.body.email || '').trim()).toLowerCase();
  
  // 1. Verificar si email existe
  User.findOne({ email: email }).then((user) => {
    if (user && email != "") {
      // Email ya existe
      message = "Email already in use";
      res.redirect('/');
      return;
    }
    
    // 2. Verificar si teléfono existe
    User.findOne({ 
      phone: req.body.phone, 
      country_phone_code: req.body.country_phone_code 
    }).then((user) => {
      if (user) {
        // Teléfono ya existe
        message = "Phone already in use";
        res.redirect('/');
        return;
      }
      
      // 3. Crear nuevo usuario
      const crypto = require('crypto');
      const referralCode = crypto.randomBytes(8).toString('hex').toUpperCase();
      
      const newUser = new User({
        email: email,
        phone: req.body.phone,
        country_phone_code: req.body.country_phone_code,
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        password: req.body.password, // Debería hashearse
        referral_code: referralCode,
        city: req.body.city
      });
      
      newUser.save().then((savedUser) => {
        req.session.user = savedUser;
        res.redirect('/dashboard');
      }).catch((err) => {
        res.status(500).json({ error: err.message });
      });
    });
  });
};
```

### Después (PostgreSQL)
```javascript
const { 
  findUserByEmail, 
  findUserByPhone, 
  createUser,
  hashPassword,
  generateReferralCode
} = require('../db/auth-helpers');

exports.user_register_post = async function (req, res, next) {
  try {
    const email = ((req.body.email || '').trim()).toLowerCase();
    
    // 1. Verificar si email existe
    if (email) {
      const existingUser = await findUserByEmail(email);
      if (existingUser) {
        message = "Email already in use";
        res.redirect('/');
        return;
      }
    }
    
    // 2. Verificar si teléfono existe
    const existingPhone = await findUserByPhone(
      req.body.phone, 
      req.body.country_phone_code
    );
    if (existingPhone) {
      message = "Phone already in use";
      res.redirect('/');
      return;
    }
    
    // 3. Crear nuevo usuario
    const hashedPassword = await hashPassword(req.body.password);
    const referralCode = generateReferralCode(8);
    
    const newUser = await createUser({
      email: email,
      phone: req.body.phone,
      countryPhoneCode: req.body.country_phone_code,
      firstName: req.body.first_name,
      lastName: req.body.last_name,
      password: hashedPassword,
      refferalCode: referralCode,
      city: req.body.city
    });
    
    req.session.user = newUser;
    res.redirect('/dashboard');
    
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: err.message });
  }
};
```

## 📝 Cambios Clave

### 1. Callbacks → Async/Await
**MongoDB:**
```javascript
User.findOne({ email }).then((user) => {
  // ...
}).catch((err) => {
  // ...
});
```

**PostgreSQL:**
```javascript
try {
  const user = await findUserByEmail(email);
  // ...
} catch (err) {
  // ...
}
```

### 2. Nombres de Campos (snake_case → camelCase)
**MongoDB:**
```javascript
{
  first_name: 'John',
  country_phone_code: '+1',
  referral_code: 'ABC123'
}
```

**PostgreSQL:**
```javascript
{
  firstName: 'John',
  countryPhoneCode: '+1',
  refferalCode: 'ABC123' // mantiene el typo original
}
```

### 3. Hashing de Contraseñas
**MongoDB (manual):**
```javascript
const bcrypt = require('bcryptjs');
const salt = await bcrypt.genSalt(10);
const hash = await bcrypt.hash(password, salt);
```

**PostgreSQL (helper):**
```javascript
const { hashPassword } = require('../db/auth-helpers');
const hash = await hashPassword(password);
```

### 4. Generación de IDs
**MongoDB:**
```javascript
// Auto-generado por Mongoose + mongoose-sequence
// unique_id se genera automáticamente
```

**PostgreSQL:**
```javascript
const { generateUniqueId } = require('../db/auth-helpers');
const uniqueId = await generateUniqueId('user');
```

## 🚀 Funciones Helper Disponibles

### Usuarios
- `findUserByEmail(email)` - Buscar por email
- `findUserByPhone(phone, countryPhoneCode)` - Buscar por teléfono
- `findUserBySocialId(socialId, loginBy)` - Buscar por Google/Facebook
- `findUserByToken(token)` - Buscar por token de sesión
- `createUser(userData)` - Crear nuevo usuario
- `updateUserToken(userId, token)` - Actualizar token
- `updateUserDevice(userId, deviceToken, deviceType)` - Actualizar dispositivo

### Providers (Conductores)
- `findProviderByEmail(email)`
- `findProviderByPhone(phone, countryPhoneCode)`
- `createProvider(providerData)`
- `updateProviderToken(providerId, token, deviceToken, deviceType)`

### Admins
- `findAdminByEmail(email)`
- `createAdmin(adminData)`
- `updateAdminSession(adminId, ipAddress)`

### Utilidades
- `generateUniqueId(tableName)` - Genera siguiente unique_id
- `generateUniqueIdForTable(table)` - Genérica para cualquier tabla
- `hashPassword(password)` - Hash con bcrypt
- `comparePassword(password, hash)` - Verificar contraseña
- `generateToken(length)` - Token aleatorio
- `generateReferralCode(length)` - Código de referido
- `findCountryByName(countryName)` - Buscar país
- `findCityByName(cityName)` - Buscar ciudad

## ⚡ Migración Gradual

Puedes migrar **gradualmente** sin romper el código existente:

### Paso 1: Agregar helpers sin eliminar MongoDB
```javascript
// Mantén ambas versiones temporalmente
const User = require('../models/user'); // MongoDB
const { findUserByEmail } = require('../db/auth-helpers'); // PostgreSQL

// Usa la nueva versión para operaciones de lectura
const user = await findUserByEmail(email);

// Mantén MongoDB para escrituras (por ahora)
const newUser = new User(data);
await newUser.save();
```

### Paso 2: Migrar operaciones una por una
```javascript
// Migra solo búsquedas primero
const user = await findUserByEmail(email); // ✅ PostgreSQL
const userByPhone = await findUserByPhone(phone, code); // ✅ PostgreSQL

// Migra creación después
const newUser = await createUser(data); // ✅ PostgreSQL
```

### Paso 3: Eliminar código MongoDB
```javascript
// Elimina imports antiguos
// const User = require('../models/user'); // ❌ Ya no se usa

// Solo helpers PostgreSQL
const { findUserByEmail, createUser } = require('../db/auth-helpers'); // ✅
```

## 🎯 Ejemplo Real: Login

### MongoDB
```javascript
exports.user_login = function (req, res) {
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;
  
  User.findOne({ email: email }).then((user) => {
    if (!user) {
      return res.json({ success: false, message: 'User not found' });
    }
    
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (isMatch) {
        req.session.user = user;
        res.json({ success: true, user: user });
      } else {
        res.json({ success: false, message: 'Invalid password' });
      }
    });
  });
};
```

### PostgreSQL
```javascript
const { findUserByEmail, comparePassword } = require('../db/auth-helpers');

exports.user_login = async function (req, res) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;
    
    const user = await findUserByEmail(email);
    if (!user) {
      return res.json({ success: false, message: 'User not found' });
    }
    
    const isMatch = await comparePassword(password, user.password);
    if (isMatch) {
      req.session.user = user;
      res.json({ success: true, user });
    } else {
      res.json({ success: false, message: 'Invalid password' });
    }
    
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};
```

## 📚 Recursos

- **Auth Helpers:** `db/auth-helpers.ts`
- **Schema Drizzle:** `db/schema.ts`
- **Script de Migración:** `scripts/migrate-mongo-to-postgres.js`
- **Documentación:** `docs/postgresql-migration-status.md`

## ✅ Checklist de Migración

- [ ] Cambiar `User.findOne()` → `findUserByEmail()` o `findUserByPhone()`
- [ ] Cambiar `new User().save()` → `createUser()`
- [ ] Convertir callbacks/promises → async/await
- [ ] Cambiar nombres de campos: snake_case → camelCase
- [ ] Usar `hashPassword()` para contraseñas
- [ ] Usar `generateUniqueId()` para IDs manuales
- [ ] Manejar errores con try/catch
- [ ] Probar la funcionalidad migrada
- [ ] Eliminar código MongoDB antiguo
