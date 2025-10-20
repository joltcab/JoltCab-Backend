# Firebase Admin SDK Setup

## Required: Service Account Key

To enable Google Login for the admin panel, you need to download the Firebase service account key and place it in this directory.

### Steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **joltcab-9cdde**
3. Click on the gear icon (⚙️) next to "Project Overview" → **Project settings**
4. Go to the **Service accounts** tab
5. Click **Generate new private key**
6. Save the downloaded JSON file as `serviceAccountKey.json` in this directory

### File Location:
```
/Users/odgmusic/Project_JoltCab/backend/config/firebase/serviceAccountKey.json
```

### Security Note:
- **NEVER commit this file to git**
- The `.gitignore` should already exclude this file
- Keep this file secure as it provides admin access to your Firebase project

### Verification:
After placing the file, restart your backend server. You should see:
```
✓ Firebase Admin SDK initialized successfully
```

If you see an error, check:
1. The file is named exactly `serviceAccountKey.json`
2. The file is valid JSON
3. The file is in the correct directory
