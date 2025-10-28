# 🚀 Guía de Integración JoltCab para Emergent.sh

## ⚠️ PROBLEMA DETECTADO

La app está intentando usar:
```
❌ POST https://joltcab.com/api/auth/login  → 404 Not Found
```

**Razón:** Este endpoint `/api/auth/*` es NUEVO y **NO está desplegado en producción** todavía.

---

## ✅ SOLUCIÓN: Usar Endpoints Legacy

### 1. Login Correcto

**Endpoint que SÍ funciona en producción:**
```
✅ POST https://joltcab.com/userslogin
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "123456",
  "device_type": "web",
  "login_by": "manual"
}
```

**Response Exitoso:**
```json
{
  "success": true,
  "message": "Login successfully",
  "user_id": "507f1f77bcf86cd799439011",
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "user@example.com",
  "phone": "1234567890",
  "country_phone_code": "+1",
  "token": "abc123...",
  "wallet": 0,
  "picture": "https://...",
  "referral_code": "ABC12345"
}
```

---

### 2. Registro Correcto

**Endpoint que SÍ funciona en producción:**
```
✅ POST https://joltcab.com/userregister
```

**Request Body:**
```json
{
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "user@example.com",
  "phone": "1234567890",
  "country_phone_code": "+1",
  "country": "United States",
  "password": "123456",
  "login_by": "manual",
  "device_type": "web"
}
```

**Response Exitoso:**
```json
{
  "success": true,
  "message": "Registration successful",
  "user_id": "507f1f77bcf86cd799439011",
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "user@example.com",
  "token": "abc123...",
  "referral_code": "XYZ789"
}
```

---

## 🔧 Código para Emergent.sh

### Configuración Base

```javascript
// config.js
export const API_CONFIG = {
  BASE_URL: 'https://joltcab.com',
  SOCKET_URL: 'https://joltcab.com',
  
  // Endpoints LEGACY (los que funcionan en producción)
  ENDPOINTS: {
    // Autenticación
    LOGIN: '/userslogin',
    REGISTER: '/userregister',
    LOGOUT: '/logout',
    
    // Verificación
    CHECK_USER: '/check_user_registered',
    GET_OTP: '/get_otp',
    UPDATE_PASSWORD: '/update_password',
    
    // Usuario
    GET_USER_DETAIL: '/getuserdetail',
    UPDATE_USER: '/userupdate',
    
    // Viajes
    REQUEST_TRIP: '/request_trip',
    GET_TRIPS: '/get_trips',
    
    // Pagos
    ADD_CARD: '/add_card',
    ADD_WALLET: '/add_wallet_amount',
    
    // Promociones
    APPLY_PROMO: '/apply_promo_code',
    APPLY_REFERRAL: '/apply_referral_code'
  }
};
```

---

### Servicio de Autenticación

```javascript
// services/auth.service.js
import { API_CONFIG } from '../config';

class AuthService {
  
  /**
   * Login de usuario
   */
  async login(email, password) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.LOGIN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: password,
          device_type: 'web',
          login_by: 'manual',
          app_version: '1.0.0'
        })
      });

      const data = await response.json();

      if (data.success) {
        // Guardar datos del usuario
        this.saveUserData(data);
        return {
          success: true,
          user: {
            id: data.user_id,
            firstName: data.first_name,
            lastName: data.last_name,
            email: data.email,
            phone: data.phone,
            countryCode: data.country_phone_code,
            token: data.token,
            wallet: data.wallet,
            picture: data.picture,
            referralCode: data.referral_code
          }
        };
      } else {
        return {
          success: false,
          message: data.message || 'Login failed'
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Network error'
      };
    }
  }

  /**
   * Registro de usuario
   */
  async register(userData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REGISTER}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          first_name: userData.firstName,
          last_name: userData.lastName,
          email: userData.email,
          phone: userData.phone,
          country_phone_code: userData.countryCode || '+1',
          country: userData.country || 'United States',
          password: userData.password,
          login_by: 'manual',
          device_type: 'web'
        })
      });

      const data = await response.json();

      if (data.success) {
        // Guardar datos del usuario
        this.saveUserData(data);
        return {
          success: true,
          user: {
            id: data.user_id,
            firstName: data.first_name,
            lastName: data.last_name,
            email: data.email,
            token: data.token
          }
        };
      } else {
        return {
          success: false,
          message: data.message || 'Registration failed'
        };
      }
    } catch (error) {
      console.error('Register error:', error);
      return {
        success: false,
        message: 'Network error'
      };
    }
  }

  /**
   * Verificar si usuario existe
   */
  async checkUserExists(phone, countryCode) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHECK_USER}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phone: phone,
          country_phone_code: countryCode
        })
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Check user error:', error);
      return { success: false };
    }
  }

  /**
   * Logout
   */
  async logout() {
    const userId = localStorage.getItem('user_id');
    
    try {
      await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.LOGOUT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: userId,
          type: 'user'
        })
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearUserData();
    }
  }

  /**
   * Guardar datos del usuario
   */
  saveUserData(data) {
    localStorage.setItem('user_id', data.user_id);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user_email', data.email);
    localStorage.setItem('user_name', `${data.first_name} ${data.last_name}`);
  }

  /**
   * Limpiar datos del usuario
   */
  clearUserData() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_name');
  }

  /**
   * Verificar si está autenticado
   */
  isAuthenticated() {
    return !!localStorage.getItem('token');
  }

  /**
   * Obtener token
   */
  getToken() {
    return localStorage.getItem('token');
  }

  /**
   * Obtener user ID
   */
  getUserId() {
    return localStorage.getItem('user_id');
  }
}

export default new AuthService();
```

---

### Componente de Login (React)

```jsx
// components/Login.jsx
import React, { useState } from 'react';
import AuthService from '../services/auth.service';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await AuthService.login(email, password);

    if (result.success) {
      // Redirigir al dashboard
      window.location.href = '/dashboard';
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : 'Login'}
        </button>
      </form>
    </div>
  );
}

export default Login;
```

---

### Componente de Registro (React)

```jsx
// components/Register.jsx
import React, { useState } from 'react';
import AuthService from '../services/auth.service';

function Register() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    const result = await AuthService.register({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      countryCode: '+1',
      country: 'United States'
    });

    if (result.success) {
      // Redirigir al dashboard
      window.location.href = '/dashboard';
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="register-container">
      <h2>Register</h2>
      
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleRegister}>
        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          onChange={handleChange}
          required
        />
        
        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          onChange={handleChange}
          required
        />
        
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        
        <input
          type="tel"
          name="phone"
          placeholder="Phone"
          value={formData.phone}
          onChange={handleChange}
          required
        />
        
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />
        
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : 'Register'}
        </button>
      </form>
    </div>
  );
}

export default Register;
```

---

## 📊 Diferencias Clave

| Característica | API Moderna (`/api/auth/*`) | API Legacy (Actual) |
|----------------|----------------------------|---------------------|
| **Estado** | ❌ No desplegada | ✅ En producción |
| **Login** | `/api/auth/login` | `/userslogin` |
| **Registro** | `/api/auth/register` | `/userregister` |
| **Body Login** | `{ email, password, type }` | `{ email, password, device_type, login_by }` |
| **Body Registro** | `{ name, email, password }` | `{ first_name, last_name, email, phone, country_phone_code, country, password }` |
| **Response** | JWT token | Token simple + datos completos |

---

## ✅ Checklist para Emergent.sh

- [ ] Cambiar endpoint de `/api/auth/login` a `/userslogin`
- [ ] Cambiar endpoint de `/api/auth/register` a `/userregister`
- [ ] Actualizar body de login: agregar `device_type` y `login_by`
- [ ] Actualizar body de registro: separar `name` en `first_name` y `last_name`
- [ ] Agregar campos requeridos: `country_phone_code`, `country`
- [ ] Actualizar manejo de response (estructura diferente)
- [ ] Guardar `user_id` y `token` en localStorage
- [ ] Probar login y registro

---

## 🚀 Prueba Rápida

```bash
# Login
curl -X POST https://joltcab.com/userslogin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123456",
    "device_type": "web",
    "login_by": "manual"
  }'

# Registro
curl -X POST https://joltcab.com/userregister \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "newuser@example.com",
    "phone": "1234567890",
    "country_phone_code": "+1",
    "country": "United States",
    "password": "123456",
    "login_by": "manual"
  }'
```

---

## 📞 Resumen para Emergent.sh

**Respuesta directa a tus preguntas:**

1. **Endpoint correcto para login:**
   ```
   POST https://joltcab.com/userslogin
   ```

2. **Endpoint para registro:**
   ```
   POST https://joltcab.com/userregister
   ```

3. **Estructura de datos para login:**
   ```json
   {
     "email": "user@example.com",
     "password": "123456",
     "device_type": "web",
     "login_by": "manual"
   }
   ```

4. **Documentación completa:**
   Ver archivo `API_ENDPOINTS_DOCUMENTATION.md` en este repositorio

---

**¡Con estos cambios la app debería funcionar correctamente!** 🎉
