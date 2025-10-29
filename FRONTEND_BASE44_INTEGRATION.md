# 🎨 Integración Frontend Base44 con Backend Node.js

## 📍 Ubicación del Frontend

**Path:** `/Users/odgmusic/JoltCab_App/base44 project joltcab/jolt-cab-c98e6d49/`

## 🏗️ Estructura del Frontend

- **Framework:** React 18 + Vite
- **UI:** Radix UI + Tailwind CSS + shadcn/ui
- **Routing:** React Router DOM v7
- **Forms:** React Hook Form + Zod
- **Charts:** Recharts
- **Animations:** Framer Motion
- **SDK:** @base44/sdk (necesita ser reemplazado)

---

## 🔧 PASO 1: Configurar Variables de Entorno

Crea `/Users/odgmusic/JoltCab_App/base44 project joltcab/jolt-cab-c98e6d49/.env`:

```bash
# Backend API URL
VITE_API_URL=http://localhost:5001/api

# App Config
VITE_APP_NAME=JoltCab
VITE_APP_VERSION=2.0.0
```

---

## 🔧 PASO 2: Crear Cliente API (Reemplazar @base44/sdk)

Crea `src/lib/api-client.js`:

```javascript
/**
 * API Client para JoltCab Backend
 * Reemplaza @base44/sdk
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

class APIClient {
  constructor() {
    this.baseURL = API_URL;
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: email, password }),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  // Dashboard
  async getDashboardMetrics() {
    return this.request('/admin/dashboard/metrics');
  }

  async getIAStats(days = 7) {
    return this.request(`/admin/dashboard/ia-stats?days=${days}`);
  }

  async getVerificationStats() {
    return this.request('/admin/dashboard/verification-stats');
  }

  async getPaymentsStats() {
    return this.request('/admin/dashboard/payments-stats');
  }

  // Trips
  async calculateFare(data) {
    return this.request('/trips/calculate-fare', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async findNearbyDrivers(data) {
    return this.request('/trips/find-nearby-drivers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // AI
  async matchDriver(data) {
    return this.request('/ai/match-driver-advanced', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async calculateDynamicPrice(data) {
    return this.request('/ai/dynamic-pricing-advanced', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async chatWithSupport(data) {
    return this.request('/ai/chatbot', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Payments
  async processPayment(data) {
    return this.request('/payments/process', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async processRefund(data) {
    return this.request('/payments/refund', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Verification
  async uploadDocument(formData) {
    return this.request('/verification/upload-document', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  }

  async verifyDocumentAI(documentId) {
    return this.request('/verification/verify-document-ai', {
      method: 'POST',
      body: JSON.stringify({ document_id: documentId }),
    });
  }

  // Maps
  async geocodeAddress(address) {
    return this.request('/maps/geocode-address', {
      method: 'POST',
      body: JSON.stringify({ address }),
    });
  }

  async getRoute(waypoints) {
    return this.request('/maps/get-route', {
      method: 'POST',
      body: JSON.stringify({ waypoints }),
    });
  }

  // Notifications
  async sendNotification(data) {
    return this.request('/notifications/send', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async sendMassNotification(data) {
    return this.request('/notifications/mass', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // WhatsApp
  async sendWhatsAppNotification(data) {
    return this.request('/whatsapp/notify', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Admin
  async getAdminUsers() {
    return this.request('/admin/users');
  }

  async createAdminUser(data) {
    return this.request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new APIClient();
export default apiClient;
```

---

## 🔧 PASO 3: Actualizar Imports en el Frontend

Busca y reemplaza en todos los archivos:

```javascript
// ANTES:
import { base44 } from '@base44/sdk';

// DESPUÉS:
import apiClient from '@/lib/api-client';
```

---

## 🔧 PASO 4: Actualizar Llamadas a la API

### Ejemplo: Dashboard

**ANTES (Base44 SDK):**
```javascript
const metrics = await base44.dashboard.getMetrics();
```

**DESPUÉS (API Client):**
```javascript
const metrics = await apiClient.getDashboardMetrics();
```

### Ejemplo: Auth

**ANTES:**
```javascript
const user = await base44.auth.login(email, password);
```

**DESPUÉS:**
```javascript
const response = await apiClient.login(email, password);
if (response.success) {
  apiClient.setToken(response.token);
}
```

---

## 🚀 PASO 5: Iniciar el Frontend

```bash
cd "/Users/odgmusic/JoltCab_App/base44 project joltcab/jolt-cab-c98e6d49"

# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev

# El frontend estará en: http://localhost:5173
```

---

## 🔗 PASO 6: Configurar CORS en el Backend

Asegúrate de que el backend permita requests desde el frontend:

En `/Users/odgmusic/JoltCab_App/joltcab-backend/config/express.js`:

```javascript
// CORS configuration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});
```

---

## 📋 PASO 7: Mapeo de Rutas

### Frontend → Backend

| Frontend Route | Backend Endpoint | Método |
|---------------|------------------|--------|
| `/dashboard` | `/api/admin/dashboard/metrics` | GET |
| `/trips` | `/api/trips/*` | GET/POST |
| `/drivers` | `/api/trips/find-nearby-drivers` | POST |
| `/ai/matching` | `/api/ai/match-driver-advanced` | POST |
| `/ai/pricing` | `/api/ai/dynamic-pricing-advanced` | POST |
| `/ai/support` | `/api/ai/chatbot` | POST |
| `/payments` | `/api/payments/*` | GET/POST |
| `/verification` | `/api/verification/*` | GET/POST |
| `/notifications` | `/api/notifications/*` | POST |
| `/whatsapp` | `/api/whatsapp/*` | POST |
| `/admin/users` | `/api/admin/users` | GET/POST |

---

## 🎨 PASO 8: Personalización del Frontend

### Actualizar Branding

En `src/config/app.js`:

```javascript
export const appConfig = {
  name: 'JoltCab',
  version: '2.0.0',
  apiUrl: import.meta.env.VITE_API_URL,
  logo: '/logo.png',
  colors: {
    primary: '#667eea',
    secondary: '#764ba2',
  },
};
```

### Actualizar Logo

Reemplaza `/public/logo.png` con el logo de JoltCab.

---

## 🧪 PASO 9: Testing

### Test de Conexión

Crea `src/pages/TestConnection.jsx`:

```javascript
import { useEffect, useState } from 'react';
import apiClient from '@/lib/api-client';

export default function TestConnection() {
  const [status, setStatus] = useState('testing...');

  useEffect(() => {
    async function test() {
      try {
        const response = await fetch('http://localhost:5001/api/diagnostics');
        const data = await response.json();
        setStatus('✅ Connected! Backend is running');
        console.log('Backend response:', data);
      } catch (error) {
        setStatus('❌ Connection failed: ' + error.message);
      }
    }
    test();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Backend Connection Test</h1>
      <p className="text-lg">{status}</p>
    </div>
  );
}
```

---

## 📦 PASO 10: Build para Producción

```bash
# Build
npm run build

# Los archivos estarán en: dist/

# Puedes servir el build con el backend:
# Copia dist/ a /Users/odgmusic/JoltCab_App/joltcab-backend/public/app/
```

---

## 🎯 Resumen de Cambios Necesarios

1. ✅ Crear `.env` con `VITE_API_URL`
2. ✅ Crear `src/lib/api-client.js`
3. ✅ Reemplazar `@base44/sdk` con `apiClient`
4. ✅ Actualizar todas las llamadas a la API
5. ✅ Configurar CORS en el backend
6. ✅ Actualizar branding (logo, colores, nombre)
7. ✅ Testing de conexión
8. ✅ Build para producción

---

## 🚀 Comandos Rápidos

```bash
# Terminal 1: Backend
cd /Users/odgmusic/JoltCab_App/joltcab-backend
npm start

# Terminal 2: Frontend
cd "/Users/odgmusic/JoltCab_App/base44 project joltcab/jolt-cab-c98e6d49"
npm install
npm run dev

# Acceder:
# Backend: http://localhost:5001
# Frontend: http://localhost:5173
```

---

## 📝 Notas Importantes

- El frontend usa **@base44/sdk** que necesita ser reemplazado completamente
- Todas las rutas del frontend apuntan a Base44 Cloud, necesitan apuntar a tu backend local
- El frontend tiene 88 páginas, todas necesitan actualizar sus llamadas a la API
- Usa el `api-client.js` como wrapper para todas las llamadas

---

## 🎉 Resultado Final

Una vez completados estos pasos, tendrás:
- ✅ Frontend React moderno funcionando
- ✅ Conectado a tu backend Node.js/Express
- ✅ Sin dependencias de Base44 Cloud
- ✅ Todas las 87 funciones disponibles
- ✅ UI moderna con Tailwind + shadcn/ui

**¡Tu aplicación JoltCab completa estará funcionando!** 🚀
