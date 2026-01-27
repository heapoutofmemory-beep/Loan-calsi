# Bank Loan Calculator - Full Stack Application with Firebase

This project provides a complete setup for a Loan Calculator application with a modern tech stack.

## Quick Start

### Prerequisites
- Node.js v14+
- Firebase Project (with Google authentication enabled)
- npm or yarn

### Installation & Setup

1. **Set up Firebase Project** (see README.md for detailed steps)

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your Firebase credentials
   npm run dev  # Runs on port 5000
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   # Edit .env with your Firebase config
   npm start  # Runs on port 3000
   ```

## Project Architecture

- **Backend**: Express.js server with Firebase Admin SDK
- **Frontend**: React with Firebase Web SDK
- **Database**: Firestore for user data
- **Storage**: Firebase Cloud Storage for file uploads
- **Authentication**: Firebase Auth with Google Sign-In

## Key Components

✅ Google OAuth authentication  
✅ User profile management  
✅ File upload/download with Firebase Storage  
✅ Protected routes and API endpoints  
✅ Responsive UI design  
✅ Real-time data sync with Firestore  

See README.md for comprehensive documentation.
