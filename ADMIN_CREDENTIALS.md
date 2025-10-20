# Credenciales de Administrador - JoltCab Backend

## Usuarios Administradores Configurados

### Admin Principal
- **Email**: `admin@joltcab.com`
- **Nombre**: Admin JoltCab
- **Contraseña**: `@Odg4383@`
- **Hash MD5**: `6ddafdd7879bdb84f368aee5f47650e6`

### Admin Secundario
- **Email**: `info@joltcab.com`
- **Usuario**: joltcab
- **Contraseña**: `@Odg4383@` (actualizada)
- **Hash MD5**: `6ddafdd7879bdb84f368aee5f47650e6`

## Notas Importantes

1. **Sistema de Hash**: El sistema usa MD5 para hashear contraseñas
2. **Ubicación**: Los usuarios admin se encuentran en la colección `admins` de MongoDB
3. **Base de Datos**: `SubeUp`

## Acceso al Panel de Administración

- **URL Local**: `http://localhost:5003/admin`
- **Puerto**: 5003

## Seguridad

⚠️ **IMPORTANTE**: 
- Este archivo contiene información sensible
- NO debe ser compartido públicamente
- NO debe ser incluido en el control de versiones
- Considera agregar este archivo a `.gitignore`

## Cambiar Contraseña

Para cambiar la contraseña de un admin, usa el siguiente comando:

```bash
# Generar hash MD5 de la nueva contraseña
node -p "require('crypto').createHash('md5').update('TU_NUEVA_CONTRASEÑA').digest('hex')"

# Actualizar en MongoDB
mongosh SubeUp --eval "db.admins.updateOne({email: 'EMAIL_DEL_ADMIN'}, {\$set: {password: 'HASH_MD5_GENERADO'}})"
```

## Ejemplo

```bash
# Generar hash para la contraseña "MiNuevaPass123"
node -p "require('crypto').createHash('md5').update('MiNuevaPass123').digest('hex')"

# Actualizar admin@joltcab.com
mongosh SubeUp --eval "db.admins.updateOne({email: 'admin@joltcab.com'}, {\$set: {password: 'HASH_GENERADO'}})"
```

---

**Última actualización**: 2025-10-05
**Estado**: ✓ Ambos admins configurados con contraseña `@Odg4383@`
