# 🔐 Password MD5 para Admin

## Credenciales Admin

```
Email: admin@joltcab.com
Password: @Odg4383@
```

## Password en MD5

El password `@Odg4383@` en MD5 es:

```
5e8667a439c68f5145dd2fcbec4c6e0f
```

## Comando MongoDB para Actualizar

```javascript
db.admins.updateOne(
  { email: "admin@joltcab.com" },
  { $set: { password: "5e8667a439c68f5145dd2fcbec4c6e0f" } }
)
```

## Verificar en MongoDB

```javascript
db.admins.findOne({ email: "admin@joltcab.com" })
```

Deberías ver:
```json
{
  "_id": ObjectId("..."),
  "email": "admin@joltcab.com",
  "password": "5e8667a439c68f5145dd2fcbec4c6e0f",
  "first_name": "Admin",
  "last_name": "JoltCab",
  ...
}
```

## Generar Otros Passwords

Para generar el MD5 de cualquier password:

```bash
echo -n "tu_password" | md5
```

O en Node.js:
```javascript
const crypto = require('crypto');
const password = 'tu_password';
const hash = crypto.createHash('md5').update(password).digest('hex');
console.log(hash);
```

## Verificación del Login

El backend en `/app/routes/api/auth.js` verifica el password así:

```javascript
const hashedPassword = crypto
  .createHash('md5')
  .update(password)
  .digest('hex');

if (user.password !== hashedPassword) {
  return res.status(401).json({
    success: false,
    message: 'Invalid credentials'
  });
}
```

Por lo tanto, el password en la base de datos DEBE estar en MD5.
