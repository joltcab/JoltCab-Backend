# Google Login Setup Guide for JoltCab Admin Panel

## Overview
This guide will help you set up Google Login for the JoltCab admin panel using Firebase Authentication.

## Prerequisites
- Firebase project: `joltcab-9cdde`
- Google Cloud Console access
- Admin access to the JoltCab backend

---

## Step 1: Download Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **joltcab-9cdde**
3. Click on the gear icon (⚙️) next to "Project Overview" → **Project settings**
4. Go to the **Service accounts** tab
5. Click **Generate new private key**
6. Save the downloaded JSON file as `serviceAccountKey.json`
7. Place it in: `/Users/odgmusic/Project_JoltCab/backend/config/firebase/serviceAccountKey.json`

**Security Note:** This file is already added to `.gitignore` and will NOT be committed to git.

---

## Step 2: Configure Authorized Domains in Firebase

1. In Firebase Console, go to **Authentication** → **Settings** → **Authorized domains**
2. Add your domain(s):
   - `localhost` (for local development)
   - Your production domain (e.g., `admin.joltcab.com`)

---

## Step 3: Set Admin Firebase UID

You need to set your Google account's Firebase UID as the admin user:

### Option A: Using MongoDB Compass or CLI

1. Log in with Google once (it will fail authorization, but that's OK)
2. Check the browser console for your Firebase UID
3. Update the settings collection in MongoDB:

```javascript
db.settings.updateOne(
  {},
  { $set: { admin_firebase_uid: "YOUR_FIREBASE_UID_HERE" } }
)
```

### Option B: Using the Admin Panel (if you have access)

1. Go to Settings in the admin panel
2. Add a new field: `admin_firebase_uid`
3. Set the value to your Firebase UID

### How to Get Your Firebase UID:

1. Open the admin login page
2. Open browser Developer Tools (F12) → Console tab
3. Click "Sign in with Google"
4. Complete the Google sign-in
5. In the console, you'll see: `Google login successful: your-email@gmail.com`
6. The error message will also show your UID
7. Copy the UID and update the database

---

## Step 4: Verify Setup

1. Restart the backend:
   ```bash
   cd /Users/odgmusic/Project_JoltCab/backend
   pm2 restart all
   ```

2. Check logs for Firebase initialization:
   ```bash
   pm2 logs server --lines 50
   ```
   
   You should see: `✓ Firebase Admin SDK initialized successfully`

3. Access the admin login page
4. Click "Sign in with Google"
5. Select your Google account
6. You should be redirected to the admin dashboard

---

## Troubleshooting

### Error: "popup-closed-by-user"
- **Cause:** You closed the Google sign-in popup before completing authentication
- **Solution:** Click the button again and complete the sign-in process

### Error: "popup-blocked"
- **Cause:** Your browser is blocking pop-ups
- **Solution:** Allow pop-ups for this site in your browser settings

### Error: "unauthorized-domain"
- **Cause:** The domain is not authorized in Firebase
- **Solution:** Add the domain to Firebase Console → Authentication → Authorized domains

### Error: "Unauthorized: Not an admin user"
- **Cause:** Your Firebase UID is not set in the database
- **Solution:** Follow Step 3 to set your Firebase UID

### Error: "Firebase service account key not found"
- **Cause:** The service account key file is missing
- **Solution:** Follow Step 1 to download and place the file

### Error: "Invalid or expired token"
- **Cause:** The Firebase token has expired or is invalid
- **Solution:** Clear browser cache and try again

---

## Files Modified/Created

### New Files:
- `/app/admin_routes/auth.js` - Authentication endpoints
- `/app/middleware/firebase-auth.js` - Firebase token verification middleware
- `/config/firebase.js` - Firebase Admin SDK initialization
- `/config/firebase/README.md` - Service account key setup instructions

### Modified Files:
- `/app/views/admin_login.html` - Added Google login button and Firebase SDK
- `/config/express.js` - Added auth route
- `/app/models/admin_settings.js` - Added `admin_firebase_uid` field
- `/.gitignore` - Added service account key to ignore list

---

## API Endpoints

### POST `/admin/auth/verify`
Verifies Firebase ID token and checks if user is admin.

**Request:**
```json
{
  "token": "firebase_id_token"
}
```

**Response (Success):**
```json
{
  "success": true,
  "user": {
    "uid": "firebase_uid",
    "email": "admin@example.com",
    "name": "Admin Name",
    "picture": "https://..."
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Unauthorized: Not an admin user"
}
```

### POST `/admin/auth/logout`
Logs out the admin user (clears session).

---

## Security Considerations

1. **Service Account Key:** Never commit to git, never share publicly
2. **Admin UID:** Only set trusted Google accounts as admin
3. **HTTPS:** Use HTTPS in production for secure token transmission
4. **Token Storage:** Tokens are stored in localStorage (consider using httpOnly cookies for production)
5. **Token Expiration:** Firebase tokens expire after 1 hour

---

## Next Steps

After Google Login is working:
1. Implement Google Login for regular users (mobile app)
2. Add Two-Factor Authentication (2FA)
3. Implement session management with refresh tokens
4. Add role-based access control (RBAC)
