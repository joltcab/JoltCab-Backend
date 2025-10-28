# 🔥 Estructura Firebase - JoltCab Apps

## 📋 Colecciones Existentes

### 1. **driver** (Conductores)
```
Collection: driver
Document ID: DzNUg4851AH4SgLeq0kD
```

**Campos:**
- `created_time`: Timestamp
- `email`: String
- `uid`: String (Firebase Auth UID)
- Otros campos de perfil del conductor

---

### 2. **user** (Usuarios/Pasajeros)
```
Collection: user
Document ID: kd44vCHDlr59cqFZOKSP
```

**Campos:**
```javascript
{
  created_time: Timestamp,  // 6 de octubre de 2025, 4:45:58 p.m. UTC-4
  email: "joltcab@gmail.com",
  uid: "ekdISmrCcMQyF1lDEvrOdX4hSnp2"
}
```

---

### 3. **users** (Usuarios - Colección alternativa)
```
Collection: users
Document ID: p1WGWeIIt3YHCInRCpw0
```

**Campos:**
```javascript
{
  created_time: Timestamp,  // 6 de octubre de 2025, 12:00:00 a.m. UTC-4
  email: "joltcab@gmail.com",
  uid: "ekdISmrCcMQyF1lDEvrOdX4hSnp2"
}
```

---

### 4. **ride** (Viajes)
```
Collection: ride
Document ID: hUpf5LOGsYQZAZyp0eNI
```

**Campos:**
```javascript
{
  destination_address: "3240 S Cobb Dr, Smyrna, GA 30080, USA",
  destination_location: GeoPoint(33.8751328, -84.53365579999999),
  driver_location: GeoPoint(0, 0),
  driver_name: "",
  driver_uid: "ekdISmrCcMQyF1lDEvrOdX4hSnp2",
  is_driver_assigned: true,
  user_location: GeoPoint(0, 0),
  user_name: "",
  user_uid: "ekdISmrCcMQyF1lDEvrOdX4hSnp2"
}
```

---

## 🔑 Usuario de Prueba Existente

```javascript
{
  email: "joltcab@gmail.com",
  uid: "ekdISmrCcMQyF1lDEvrOdX4hSnp2"
}
```

Este usuario existe tanto como **driver** como **user**.

---

## 📱 Configuración Firebase para Emergent.sh

### 1. Credenciales Firebase

```javascript
// firebaseConfig.js
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "joltcab-XXXXX.firebaseapp.com",
  projectId: "joltcab-XXXXX",
  storageBucket: "joltcab-XXXXX.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

**⚠️ NOTA:** Necesitas proporcionar las credenciales reales de tu proyecto Firebase.

---

### 2. Estructura de Datos Recomendada

#### Colección: `users` (Pasajeros)
```javascript
{
  uid: String,              // Firebase Auth UID
  email: String,
  first_name: String,
  last_name: String,
  phone: String,
  country_phone_code: String,
  profile_image: String,
  wallet: Number,
  created_time: Timestamp,
  updated_time: Timestamp,
  is_active: Boolean,
  device_token: String,     // Para notificaciones push
  device_type: String       // ios/android/web
}
```

#### Colección: `driver` (Conductores)
```javascript
{
  uid: String,              // Firebase Auth UID
  email: String,
  first_name: String,
  last_name: String,
  phone: String,
  country_phone_code: String,
  profile_image: String,
  vehicle_type: String,
  vehicle_plate: String,
  license_number: String,
  is_online: Boolean,
  current_location: GeoPoint,
  rating: Number,
  total_trips: Number,
  created_time: Timestamp,
  updated_time: Timestamp,
  is_approved: Boolean,
  device_token: String,
  device_type: String
}
```

#### Colección: `ride` (Viajes)
```javascript
{
  ride_id: String,
  user_uid: String,
  user_name: String,
  user_phone: String,
  user_location: GeoPoint,
  
  driver_uid: String,
  driver_name: String,
  driver_phone: String,
  driver_location: GeoPoint,
  is_driver_assigned: Boolean,
  
  pickup_address: String,
  pickup_location: GeoPoint,
  destination_address: String,
  destination_location: GeoPoint,
  
  status: String,           // requested/accepted/started/completed/cancelled
  payment_method: String,   // cash/card/wallet
  fare: Number,
  distance: Number,
  duration: Number,
  
  created_time: Timestamp,
  accepted_time: Timestamp,
  started_time: Timestamp,
  completed_time: Timestamp,
  
  rating: Number,
  review: String
}
```

---

## 🔐 Integración Firebase + Backend

### Flujo de Autenticación

```javascript
// 1. Usuario se registra/login en Firebase
const userCredential = await signInWithEmailAndPassword(auth, email, password);
const firebaseUser = userCredential.user;

// 2. Obtener token de Firebase
const firebaseToken = await firebaseUser.getIdToken();

// 3. Enviar al backend de JoltCab para sincronizar
const response = await fetch('https://joltcab.com/userslogin', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${firebaseToken}`  // Opcional
  },
  body: JSON.stringify({
    email: email,
    password: password,
    firebase_uid: firebaseUser.uid,
    device_type: 'web',
    login_by: 'manual'
  })
});

const joltcabData = await response.json();

// 4. Guardar datos de ambos sistemas
localStorage.setItem('firebase_uid', firebaseUser.uid);
localStorage.setItem('joltcab_user_id', joltcabData.user_id);
localStorage.setItem('joltcab_token', joltcabData.token);
```

---

## 📝 Código para Emergent.sh

### Servicio Firebase

```javascript
// services/firebase.service.js
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  query,
  where,
  getDocs 
} from 'firebase/firestore';

// Configuración Firebase
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "joltcab-XXXXX.firebaseapp.com",
  projectId: "joltcab-XXXXX",
  storageBucket: "joltcab-XXXXX.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

class FirebaseService {
  
  /**
   * Registro de usuario en Firebase
   */
  async registerUser(email, password, userData) {
    try {
      // 1. Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // 2. Guardar datos en Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: email,
        first_name: userData.firstName,
        last_name: userData.lastName,
        phone: userData.phone,
        country_phone_code: userData.countryCode || '+1',
        created_time: new Date(),
        updated_time: new Date(),
        is_active: true
      });
      
      return {
        success: true,
        user: user,
        uid: user.uid
      };
    } catch (error) {
      console.error('Firebase register error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }
  
  /**
   * Login de usuario en Firebase
   */
  async loginUser(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Obtener datos adicionales de Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.exists() ? userDoc.data() : {};
      
      return {
        success: true,
        user: user,
        uid: user.uid,
        data: userData
      };
    } catch (error) {
      console.error('Firebase login error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }
  
  /**
   * Logout
   */
  async logout() {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      console.error('Firebase logout error:', error);
      return { success: false, message: error.message };
    }
  }
  
  /**
   * Obtener datos de usuario
   */
  async getUserData(uid) {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return {
          success: true,
          data: userDoc.data()
        };
      } else {
        return {
          success: false,
          message: 'User not found'
        };
      }
    } catch (error) {
      console.error('Get user data error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }
  
  /**
   * Actualizar ubicación del conductor
   */
  async updateDriverLocation(driverUid, latitude, longitude) {
    try {
      await updateDoc(doc(db, 'driver', driverUid), {
        current_location: {
          latitude: latitude,
          longitude: longitude
        },
        updated_time: new Date()
      });
      
      return { success: true };
    } catch (error) {
      console.error('Update driver location error:', error);
      return { success: false, message: error.message };
    }
  }
  
  /**
   * Crear viaje
   */
  async createRide(rideData) {
    try {
      const rideRef = doc(collection(db, 'ride'));
      
      await setDoc(rideRef, {
        ride_id: rideRef.id,
        user_uid: rideData.userUid,
        user_name: rideData.userName,
        user_location: {
          latitude: rideData.userLocation.lat,
          longitude: rideData.userLocation.lng
        },
        destination_address: rideData.destinationAddress,
        destination_location: {
          latitude: rideData.destinationLocation.lat,
          longitude: rideData.destinationLocation.lng
        },
        driver_uid: '',
        driver_name: '',
        driver_location: { latitude: 0, longitude: 0 },
        is_driver_assigned: false,
        status: 'requested',
        created_time: new Date()
      });
      
      return {
        success: true,
        rideId: rideRef.id
      };
    } catch (error) {
      console.error('Create ride error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }
  
  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    return auth.currentUser;
  }
  
  /**
   * Verificar si está autenticado
   */
  isAuthenticated() {
    return !!auth.currentUser;
  }
}

export default new FirebaseService();
```

---

## 🔄 Sincronización Firebase ↔ Backend

### Estrategia Recomendada

1. **Firebase:** Autenticación y datos en tiempo real
2. **Backend JoltCab:** Lógica de negocio, pagos, historial

```javascript
// Flujo completo de registro
async function registerComplete(userData) {
  // 1. Registrar en Firebase
  const firebaseResult = await FirebaseService.registerUser(
    userData.email,
    userData.password,
    userData
  );
  
  if (!firebaseResult.success) {
    throw new Error(firebaseResult.message);
  }
  
  // 2. Registrar en Backend JoltCab
  const joltcabResult = await fetch('https://joltcab.com/userregister', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      first_name: userData.firstName,
      last_name: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      country_phone_code: userData.countryCode,
      country: userData.country,
      password: userData.password,
      firebase_uid: firebaseResult.uid,  // Vincular con Firebase
      login_by: 'manual',
      device_type: 'web'
    })
  });
  
  const joltcabData = await joltcabResult.json();
  
  // 3. Guardar ambos IDs
  localStorage.setItem('firebase_uid', firebaseResult.uid);
  localStorage.setItem('joltcab_user_id', joltcabData.user_id);
  localStorage.setItem('joltcab_token', joltcabData.token);
  
  return {
    firebase: firebaseResult,
    joltcab: joltcabData
  };
}
```

---

## 📊 Resumen para Emergent.sh

### Datos Existentes en Firebase:
- ✅ Usuario de prueba: `joltcab@gmail.com`
- ✅ Firebase UID: `ekdISmrCcMQyF1lDEvrOdX4hSnp2`
- ✅ Colecciones: `driver`, `user`, `users`, `ride`

### Configuración Necesaria:
1. Obtener credenciales Firebase (apiKey, projectId, etc.)
2. Configurar Firebase en las apps
3. Sincronizar con backend JoltCab (`https://joltcab.com`)

### Endpoints Backend:
- Login: `POST https://joltcab.com/userslogin`
- Registro: `POST https://joltcab.com/userregister`

### Flujo:
1. Usuario se autentica en Firebase
2. Se sincroniza con backend JoltCab
3. Se guardan ambos tokens/IDs
4. Firebase para tiempo real, Backend para lógica de negocio

---

**¿Necesitas las credenciales completas de Firebase para pasarlas a emergent.sh?**
