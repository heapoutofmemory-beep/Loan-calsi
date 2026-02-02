const express = require('express');
const router = express.Router();
const { auth, db, admin } = require('../config/firebase'); // Added admin import
const { OAuth2Client } = require('google-auth-library'); // For Google OAuth2
const { UserDetails } = require('loan-calsi-shared'); // Import UserDetails - currently unused, but good for context if we had a backend schema

// --- Google OAuth2 Client Setup ---
const oAuth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.CORS_ORIGIN}/api/auth/google/callback` // Redirect URI
);

// --- Helper: Get Permissions from Modules ---
const getPermissionsFromModules = async (moduleIds) => {
  if (!moduleIds || !Array.isArray(moduleIds) || moduleIds.length === 0) return [];

  try {
    // 1. Fetch Modules
    const moduleRefs = moduleIds.map(id => db.collection('modules').doc(id));
    const moduleSnapshots = await db.getAll(...moduleRefs);

    const functionIds = new Set();
    moduleSnapshots.forEach(doc => {
      if (doc.exists) {
        const data = doc.data();
        if (data.functions && Array.isArray(data.functions)) {
          data.functions.forEach(fid => functionIds.add(fid));
        }
      }
    });

    if (functionIds.size === 0) return [];

    // 2. Fetch Functions
    const funcRefs = Array.from(functionIds).map(id => db.collection('functions').doc(id));
    const funcSnapshots = await db.getAll(...funcRefs);

    const permissions = [];
    funcSnapshots.forEach(doc => {
      if (doc.exists) {
        const data = doc.data();
        if (data.name) permissions.push(data.name);
      }
    });
    return permissions;
  } catch (error) {
    console.error('Error fetching module permissions:', error);
    return [];
  }
};

// --- Helper to get/create user profile from Firestore ---
// This function now also determines permissions based on the role stored in Firestore
const getUserProfileFromFirestore = async (uid, firebaseUser = null) => {
  const userDocRef = db.collection('users').doc(uid);
  let permissions = [];
  const userDoc = await userDocRef.get();
  if (userDoc.exists) {
    console.log('User profile found in Firestore for UID:', uid);
    const userProfile = userDoc.data();
    permissions = await getPermissionsFromModules(userProfile.modules) || [];

    // Update last login
    await userDocRef.update({
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { ...userProfile, permissions: permissions };
  } else {
    throw new Error('User profile not found in Firestore');
  }
};

// --- Helper: Exchange Custom Token for ID Token ---
// Required because auth.createSessionCookie needs an ID Token, but Admin SDK only gives us UIDs.
const exchangeCustomTokenForIdToken = async (customToken) => {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) throw new Error('FIREBASE_WEB_API_KEY is not set');

  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: customToken, returnSecureToken: true }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Token exchange failed');
  return data.idToken;
};


// --- NEW: Initiate Google OAuth Redirect ---
router.get('/google', (req, res) => {
  const authorizeUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'],
    prompt: 'consent',
  });
  res.redirect(authorizeUrl);
});

// --- NEW: Google OAuth Callback ---
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);

    const ticket = await oAuth2Client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const googleUid = payload['sub']; // Google user ID
    const email = payload['email'];
    const displayName = payload['name'];
    const photoURL = payload['picture'];

    // Authenticate with Firebase using Google ID Token
    let firebaseUser;
    try {
      firebaseUser = await auth.getUser(googleUid); // Try to get user by UID
    } catch (e) {
      // User doesn't exist in Firebase Auth with this UID, check by email
      try {
        firebaseUser = await auth.getUserByEmail(email);
      } catch (e2) {
        // User not found by UID or email, create new user
        firebaseUser = await auth.createUser({
          uid: googleUid, // Use Google's UID as Firebase UID for consistency
          email,
          displayName,
          photoURL,
        });
      }
    }

    // Generate Session Cookie
    const customToken = await auth.createCustomToken(firebaseUser.uid);
    const idToken = await exchangeCustomTokenForIdToken(customToken);

    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn });
    const options = { maxAge: expiresIn, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' };
    res.cookie('session', sessionCookie, options);

    res.redirect(`${process.env.CORS_ORIGIN}/dashboard`);
  } catch (error) {
    console.error('Error in Google OAuth callback:', error);
    res.redirect(`${process.env.CORS_ORIGIN}/login?error=google_auth_failed`);
  }
});

// --- MODIFIED: Unified login endpoint (Email/Password) ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Authenticate with Firebase REST API to verify password
    // This requires the FIREBASE_WEB_API_KEY environment variable
    const apiKey = process.env.FIREBASE_WEB_API_KEY;
    if (!apiKey) {
      console.error('FIREBASE_WEB_API_KEY is not set');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const authResponse = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });

    const authData = await authResponse.json();

    if (!authResponse.ok) {
      const msg = authData.error?.message || 'Authentication failed';
      if (['EMAIL_NOT_FOUND', 'INVALID_PASSWORD', 'INVALID_LOGIN_CREDENTIALS'].some(code => msg.includes(code))) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      if (msg.includes('USER_DISABLED')) {
        return res.status(403).json({ error: 'Account disabled' });
      }
      throw new Error(msg);
    }

    const { localId: uid } = authData;

    // Get user profile and return it
    const userProfile = await getUserProfileFromFirestore(uid, {
      email: authData.email,
      displayName: authData.displayName
    });
    console.log('User profile:', userProfile);

    // Create Session Cookie with User Details (Claims)
    // We create a custom token with role/permissions, exchange it for an ID token, then create a session cookie.
    const claims = {
      role: userProfile.role,
      permissions: userProfile.permissions,
      modules: userProfile.modules
    };
    const customToken = await auth.createCustomToken(uid, claims);
    const idToken = await exchangeCustomTokenForIdToken(customToken);

    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn });
    const options = { maxAge: expiresIn, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' };

    res.cookie('session', sessionCookie, options);
    res.json({ success: true, user: userProfile });

  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({ error: 'Login failed', details: error.message });
  }
});

// --- MODIFIED: Register endpoint (Email/Password) ---
router.post('/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'Email, password, and display name required' });
    }

    // Create user in Firebase Auth
    const userRecord = await auth.createUser({
      email,
      password,
      displayName,
    });

    // Create corresponding user profile in Firestore with default permissions
    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName,
      photoURL: userRecord.photoURL,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      role: 'user', // Default role for new registrations
    });

    // Return user profile (JSON)
    const userProfile = await getUserProfileFromFirestore(userRecord.uid);

    // Generate Session Cookie with Claims
    const claims = {
      role: userProfile.role,
      permissions: userProfile.permissions,
      modules: userProfile.modules
    };
    const customToken = await auth.createCustomToken(userRecord.uid, claims);
    const idToken = await exchangeCustomTokenForIdToken(customToken);

    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn });
    const options = { maxAge: expiresIn, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' };
    res.cookie('session', sessionCookie, options);

    res.json({ success: true, user: userProfile });

  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 'auth/email-already-in-use') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    res.status(400).json({ error: 'Registration failed', details: error.message });
  }
});

// --- MODIFIED: Logout endpoint ---
router.post('/logout', (req, res) => {
  res.clearCookie('session');
  res.json({ success: true, message: 'Logout successful' });
});

// --- NEW: Check Session Endpoint ---
router.get('/session', async (req, res) => {
  const sessionCookie = req.cookies.session;

  if (!sessionCookie) {
    return res.status(401).json({ error: 'Unauthorized: No session cookie' });
  }

  try {
    // Verify the session cookie
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true); // checkRevoked = true
    const userProfile = await getUserProfileFromFirestore(decodedClaims.uid);

    res.json({
      success: true,
      uid: userProfile.uid,
      email: userProfile.email,
      displayName: userProfile.displayName,
      photoURL: userProfile.photoURL,
      role: userProfile.role,
      permissions: userProfile.permissions,
      modules: userProfile.modules,
    });
  } catch (error) {
    // Session cookie is invalid or revoked. Clear it and send error.
    res.clearCookie('session');
    console.error('Session verification failed:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session', details: error.message });
  }
});

module.exports = router;