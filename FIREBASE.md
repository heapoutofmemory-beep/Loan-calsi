# Firebase Configuration Guide - LoanLogic

Complete guide to set up Firebase for the LoanLogic application.

---

## 📋 Quick Summary

| Step | Action | Time |
|------|--------|------|
| 1 | Create Firebase Project | 2 min |
| 2 | Enable Google Authentication | 2 min |
| 3 | Create Firestore Database | 2 min |
| 4 | Download Service Account Key | 1 min |
| 5 | Get Web Configuration | 1 min |
| 6 | Update .env Files | 3 min |
| 7 | Test Setup | 2 min |

**Total Time: ~14 minutes**

---

## 🔗 Quick Links

- **Firebase Console:** https://console.firebase.google.com/
- **Service Account Key:** Settings → Service Accounts → Generate Private Key
- **Web Config:** Settings → Your apps → Web App

---

## Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Sign in with your Google account
3. Click **"Create a project"**
4. **Project name:** `loanlogic` (or your preferred name)
5. Click **"Continue"**
6. Choose **"Enable Google Analytics"** (optional)
7. Click **"Create project"**
8. **⏳ Wait 1-2 minutes for creation**

✅ Project created!

---

## Step 2: Enable Google Authentication

1. In left sidebar: **Build** → **Authentication**
2. Click **"Get started"**
3. Find **"Google"** in providers list
4. Click on Google provider
5. Toggle **"Enable"** (turn it blue)
6. Enter your **support email**
7. Click **"Save"**

✅ Google Sign-In enabled!

---

## Step 3: Create Firestore Database

1. In left sidebar: **Build** → **Firestore Database**
2. Click **"Create database"**
3. **Location:** Select closest region (e.g., `us-central1`)
4. **Security Rules:** Choose **"Start in production mode"**
5. Click **"Create"**
6. **⏳ Wait 1-2 minutes**

### Set Firestore Security Rules

1. Click **Rules** tab
2. Replace all content with:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

3. Click **"Publish"**

✅ Firestore created with security!

---

## Step 4: Get Backend Credentials (Service Account Key)

1. Click **⚙️ (gear icon)** at top left
2. Click **"Project Settings"**
3. Click **"Service Accounts"** tab
4. Click **"Generate New Private Key"** button
5. **JSON file downloads automatically**
6. **⚠️ Keep this file safe!**

### Extract Values from JSON

Open the JSON file and find:

```json
{
  "project_id": "loanlogic-b49fb",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-abc@loanlogic-b49fb.iam.gserviceaccount.com"
}
```

**Copy these 3 values:**
- `project_id`
- `private_key` (entire value with BEGIN/END lines)
- `client_email`

✅ Backend credentials ready!

---

## Step 5: Get Frontend Credentials (Web Config)

1. Click **⚙️ (gear icon)** at top left
2. Click **"Project Settings"**
3. Scroll to **"Your apps"** section
4. Click **"</>  Web"** icon
5. **App nickname:** `loanlogic`
6. Click **"Register app"**
7. Copy the Firebase config object:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD...",
  authDomain: "loanlogic-b49fb.firebaseapp.com",
  projectId: "loanlogic-b49fb",
  storageBucket: "loanlogic-b49fb.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456"
};
```

**Copy these 6 values:**
- apiKey
- authDomain
- projectId
- storageBucket
- messagingSenderId
- appId

✅ Frontend credentials ready!

---

## Step 6: Update .env Files

### Backend Configuration

**File:** `backend/.env`

```env
PORT=5000
NODE_ENV=development

# From Service Account JSON
FIREBASE_PROJECT_ID=your_project_id_here
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nyour_full_private_key_here\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=your_client_email_here

# Generate random secret
JWT_SECRET=your_random_secret_key_here

# CORS
CORS_ORIGIN=http://localhost:3000
```

**To generate JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend Configuration

**File:** `frontend/.env`

```env
# From Web Config
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
REACT_APP_FIREBASE_PROJECT_ID=your_project_id_here
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
REACT_APP_FIREBASE_APP_ID=your_app_id_here

# Backend API
REACT_APP_API_URL=http://localhost:5000/api
```

✅ Environment files configured!

---

## Step 7: Test Your Setup

### Start Backend

```bash
cd backend
npm run dev
```

Expected output:
```
Server running on port 5000
Frontend: http://localhost:5000
API: http://localhost:5000/api
```

### Start Frontend (new terminal)

```bash
cd frontend
npm start
```

Expected output:
```
Compiled successfully!

You can now view loanlogic-frontend in the browser.
Local: http://localhost:3000
```

### Test Google Login

1. Open http://localhost:3000 in browser
2. Click **"Sign in with Google"** button
3. Select your Google account
4. Should redirect to dashboard
5. ✅ If successful, you're all set!

---

## 🐛 Troubleshooting

### "Firebase credentials error"

**Problem:** `Error: Invalid service account...`

**Solutions:**
- Copy entire `private_key` including `-----BEGIN...-----END` lines
- Verify `project_id` and `client_email` match exactly
- Ensure no quotes around private_key in .env
- Try restarting backend: `npm run dev`

### "Google Sign-In not working"

**Problem:** Login button does nothing or shows error

**Solutions:**
- Verify Google provider is **enabled** (blue toggle) in Authentication
- Clear browser cache and cookies (Ctrl+Shift+Delete)
- Check browser console (F12) for error messages
- Verify `REACT_APP_FIREBASE_API_KEY` is correct
- Restart frontend: `npm start`

### "CORS error" in browser

**Problem:** `Access to XMLHttpRequest blocked by CORS`

**Solutions:**
- Check `CORS_ORIGIN` in backend/.env is exactly `http://localhost:3000`
- Verify port numbers (frontend 3000, backend 5000)
- Restart backend after .env changes

### "Cannot connect to backend"

**Problem:** API calls fail with network error

**Solutions:**
- Verify backend is running: http://localhost:5000/health
- Check `REACT_APP_API_URL` = `http://localhost:5000/api`
- Verify both servers are in same network
- Check firewall settings

### "Firestore permission denied"

**Problem:** Error when trying to read/write data

**Solutions:**
- Verify security rules are **published** (click Publish button)
- Make sure user is authenticated (logged in)
- Check that `request.auth.uid` matches logged-in user ID
- Review Firestore rules in Firebase Console

### "Cannot find credentials file"

**Problem:** `Error: ENOENT: no such file or directory`

**Solutions:**
- Ensure .env file exists in backend folder
- Verify all required variables are set
- Check there are no typos in variable names
- Ensure file is named exactly `.env` (not `.env.example`)

---

## ✅ Complete Checklist

- [ ] Firebase project created at https://console.firebase.google.com/
- [ ] Google Authentication enabled
- [ ] Firestore Database created with security rules published
- [ ] Service Account key downloaded and extracted
- [ ] Web app config copied
- [ ] backend/.env updated with:
  - [ ] FIREBASE_PROJECT_ID
  - [ ] FIREBASE_PRIVATE_KEY
  - [ ] FIREBASE_CLIENT_EMAIL
  - [ ] JWT_SECRET
- [ ] frontend/.env updated with 6 REACT_APP_FIREBASE_* values
- [ ] Backend server starts without errors
- [ ] Frontend server starts without errors
- [ ] Google login works successfully

---

## 📱 Environment Variables Reference

### Backend (.env)

| Variable | Source | Example |
|----------|--------|---------|
| PORT | Custom | 5000 |
| NODE_ENV | Custom | development |
| FIREBASE_PROJECT_ID | Service Account | loanlogic-b49fb |
| FIREBASE_PRIVATE_KEY | Service Account | -----BEGIN PRIVATE KEY----- ... |
| FIREBASE_CLIENT_EMAIL | Service Account | firebase-adminsdk-abc@... |
| JWT_SECRET | Generated | a1b2c3d4e5f... |
| CORS_ORIGIN | Custom | http://localhost:3000 |

### Frontend (.env)

| Variable | Source | Example |
|----------|--------|---------|
| REACT_APP_FIREBASE_API_KEY | Web Config | AIzaSyD... |
| REACT_APP_FIREBASE_AUTH_DOMAIN | Web Config | loanlogic-b49fb.firebaseapp.com |
| REACT_APP_FIREBASE_PROJECT_ID | Web Config | loanlogic-b49fb |
| REACT_APP_FIREBASE_STORAGE_BUCKET | Web Config | loanlogic-b49fb.appspot.com |
| REACT_APP_FIREBASE_MESSAGING_SENDER_ID | Web Config | 123456789012 |
| REACT_APP_FIREBASE_APP_ID | Web Config | 1:123456789012:web:abc123... |
| REACT_APP_API_URL | Custom | http://localhost:5000/api |

---

## 🔐 Security Rules Summary

### Firestore Rules
- Users can only read/write their own documents in `users/{userId}`
- All other access is denied by default
- Authenticated users only

### Storage Rules
- Users can only upload to `uploads/{userId}/*` folders
- Only authenticated users with matching UID
- Perfect for user-specific file storage

---

## 🚀 Next Steps

1. ✅ Complete Firebase setup above
2. ✅ Verify .env files are correct
3. ✅ Test Google login works
4. Deploy to Render (see DEPLOYMENT.md)
5. Update CORS_ORIGIN to production URL

---

## 📞 Still Need Help?

1. **Check browser console:** F12 → Console tab for error messages
2. **Check server logs:** Look at terminal output
3. **Verify .env files:** Exact copy-paste from Firebase
4. **Firebase Console:** Verify all services are enabled
5. **Review this guide:** Re-read troubleshooting section

Everything working? Ready to deploy! 🎉
