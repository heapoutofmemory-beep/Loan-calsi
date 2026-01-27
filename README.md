# LoanLogic - Full Stack Loan Management Application

A full-stack application built with React frontend, Node.js/Express backend, and Firebase for authentication and Firestore database.

## Features

- **Google Authentication**: Sign in securely using Google
- **User Management**: Create and manage user profiles
- **Firestore Database**: Real-time data synchronization
- **Responsive Design**: Works on desktop and mobile devices
- **Protected Routes**: Dashboard and profile pages are protected

## Project Structure

```
Loan-calsi/
├── backend/
│   ├── config/
│   │   └── firebase.js          # Firebase Admin SDK configuration
│   ├── middleware/
│   │   └── authenticate.js      # Authentication middleware
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   └── users.js             # User management routes
│   ├── server.js                # Express server
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html           # Main HTML file
│   ├── src/
│   │   ├── config/
│   │   │   └── firebase.js      # Firebase Web SDK configuration
│   │   ├── context/
│   │   │   └── AuthContext.js   # Authentication context
│   │   ├── pages/
│   │   │   ├── LoginPage.js     # Login page with Google Sign-In
│   │   │   ├── DashboardPage.js # Main dashboard
│   │   │   └── ProfilePage.js   # User profile management
│   │   ├── services/
│   │   │   └── authService.js   # API calls for authentication
│   │   ├── App.js               # Main app component with routing
│   │   └── index.js             # React entry point
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Prerequisites

- Node.js (v14+)
- npm or yarn
- Firebase project with:
  - Firestore Database enabled
  - Cloud Storage enabled
  - Authentication with Google provider enabled

## Setup Instructions

### 1. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable the following services:
   - **Authentication**: Enable Google Sign-In
   - **Firestore Database**: Create in production mode
   - **Cloud Storage**: Create a storage bucket
4. Download service account key:
   - Go to Project Settings → Service Accounts
   - Generate new private key (JSON format)
5. Copy Firebase web config from Project Settings

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Configure .env with your Firebase credentials
# FIREBASE_PROJECT_ID=your_project_id
# FIREBASE_PRIVATE_KEY=your_private_key_from_service_account
# FIREBASE_CLIENT_EMAIL=your_client_email
# CORS_ORIGIN=http://localhost:3000
# JWT_SECRET=your_secret_key_here
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Configure .env with your Firebase web config
# REACT_APP_FIREBASE_API_KEY=your_api_key
# REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
# REACT_APP_FIREBASE_PROJECT_ID=your_project_id
# REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
# REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
# REACT_APP_FIREBASE_APP_ID=your_app_id
# REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

**Terminal 1 - Start Backend Server:**
```bash
cd backend
npm run dev
# Server will run on http://localhost:5000
```

**Terminal 2 - Start Frontend Development Server:**
```bash
cd frontend
npm start
# App will open on http://localhost:3000
```

### Production Build

**Frontend:**
```bash
cd frontend
npm run build
# Creates optimized build in build/ folder
```

## API Endpoints

### Authentication
- `POST /api/auth/google-login` - Sign in with Google
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/users/profile` - Get user profile (requires auth)
- `PUT /api/users/profile` - Update user profile (requires auth)
- `DELETE /api/users/account` - Delete user account (requires auth)

### Storage
- `POST /api/storage/upload` - Upload file (requires auth)
- `GET /api/storage/download` - Download file (requires auth)
- `DELETE /api/storage/delete` - Delete file (requires auth)
- `GET /api/storage/list` - List files in directory (requires auth)

## Authentication Flow

1. User clicks "Sign in with Google" on login page
2. Firebase handles Google OAuth popup
3. Frontend receives ID token from Firebase
4. Frontend sends ID token to backend `/api/auth/google-login`
5. Backend verifies token and creates/updates user in Firestore
6. User is redirected to dashboard

## Database Structure (Firestore)

### Users Collection
```javascript
users/{uid}
{
  uid: string,
  email: string,
  displayName: string,
  photoURL: string,
  role: "user" | "admin",
  createdAt: timestamp,
  updatedAt: timestamp,
  lastLogin: timestamp
}
```

## File Storage

Files are stored in Firebase Cloud Storage with the following structure:
```
uploads/{userId}/{timestamp}_{filename}
```

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
JWT_SECRET=your_secret
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_FIREBASE_API_KEY=your_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_API_URL=http://localhost:5000/api
```

## Features Overview

### 1. Google Authentication
- Secure OAuth 2.0 login with Google
- Automatic user profile creation
- Profile photo from Google account

### 2. User Management
- View and edit user profile
- Update display name
- Delete account

### 3. File Storage
- Upload files to Firebase Cloud Storage
- Download files
- Delete files
- List files in user's directory

### 4. Protected Routes
- Dashboard is only accessible to authenticated users
- Automatic redirect to login if not authenticated

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### Firebase Credentials Error
- Verify all Firebase credentials are correct in .env files
- Check that service account has proper permissions
- Ensure Firestore and Storage are enabled in Firebase Console

### CORS Error
- Check `CORS_ORIGIN` in backend .env matches frontend URL
- Ensure backend is running before starting frontend

### Authentication Issues
- Clear browser cache and cookies
- Ensure Google provider is enabled in Firebase
- Check that ID token is being sent to backend

## Security Considerations

- Never commit .env files with credentials
- Use environment variables for all sensitive data
- Implement proper Firestore security rules
- Set up Cloud Storage security rules
- Regularly rotate JWT secrets

## Future Enhancements

- Email/password authentication
- Social login (GitHub, Facebook)
- Two-factor authentication
- User roles and permissions
- Document management
- Loan calculator with payment schedules
- Export reports to PDF
- Mobile app with React Native

## Support

For issues or questions, please check the console logs and ensure all Firebase services are properly configured.

## License

MIT License
