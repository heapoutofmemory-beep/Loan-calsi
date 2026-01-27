const express = require('express');
const router = express.Router();
const { auth, db } = require('../config/firebase');

const userPermissions = [
  "canAccessLoanCalculator",
  "canUploadFiles",
  "canDownloadFiles",
  "canDeleteOwnFiles" // More granular permission for file management
];

const adminPermissions = [
  ...userPermissions, // Admins inherit all user permissions
  "canViewAllUsers",
  "canEditUserRole",
  "canDeleteUser",
  "canManageRoles", // For future role definition
  "canAccessReports" // For future reporting module
];

const getPermissionsByRole = (role) => {
  if (role === 'admin') {
    return adminPermissions;
  }
  return userPermissions; // Default to user permissions
};

// Unified login endpoint - handles both user and admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password, isAdmin } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Admin login path
    if (isAdmin) {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@loanlogic.com';
      const adminPasswordHash = process.env.ADMIN_PASSWORD || 'admin@123';

      // Check admin credentials
      if (email !== adminEmail || password !== adminPasswordHash) {
        return res.status(401).json({ error: 'Invalid admin credentials' });
      }

      // Check if admin user exists in Firestore, if not create it
      const adminUsersSnapshot = await db.collection('users').where('email', '==', adminEmail).limit(1).get();
      
      let adminUid;
      if (adminUsersSnapshot.empty) {
        // Create admin user
        const newAdminRef = await db.collection('users').add({
          email: adminEmail,
          displayName: 'Administrator',
          photoURL: null,
          role: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
          lastLogin: new Date(),
        });
        adminUid = newAdminRef.id;
        
        // Update with uid
        await newAdminRef.update({ uid: adminUid });
      } else {
        const adminData = adminUsersSnapshot.docs[0].data();
        adminUid = adminData.uid;
        
        // Update last login
        await db.collection('users').doc(adminUid).update({
          lastLogin: new Date(),
        });
      }

      return res.json({
        success: true,
        uid: adminUid,
        email: adminEmail,
        displayName: 'Administrator',
        role: 'admin',
        photoURL: null,
        permissions: getPermissionsByRole('admin'), // Include permissions
        message: 'Admin login successful',
      });
    }

    // Regular user login path
    const usersSnapshot = await db.collection('users').where('email', '==', email).limit(1).get();

    if (usersSnapshot.empty) {
      return res.status(404).json({ error: 'User not found. Please register first.' });
    }

    const userData = usersSnapshot.docs[0].data();
    const uid = userData.uid;
    const userRole = userData.role || 'user'; // Get the user's role

    // Update last login
    await db.collection('users').doc(uid).update({
      lastLogin: new Date(),
    });

    res.json({
      success: true,
      uid,
      email: userData.email,
      displayName: userData.displayName,
      photoURL: userData.photoURL,
      role: userRole, // Use the determined role
      permissions: getPermissionsByRole(userRole), // Include permissions
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({ error: 'Login failed', details: error.message });
  }
});

// Verify Google ID token and create user
router.post('/google-login', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'ID token required' });
    }

    // Verify the Google ID token
    const decodedToken = await auth.verifyIdToken(idToken);
    const uid = decodedToken.uid;
    const email = decodedToken.email;
    const displayName = decodedToken.name;
    const photoURL = decodedToken.picture;

    // Check if user exists in Firestore
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      // Create new user document
      await db.collection('users').doc(uid).set({
        uid,
        email,
        displayName,
        photoURL,
        createdAt: new Date(),
        updatedAt: new Date(),
        role: 'user',
      });
    } else {
      // Update last login
      await db.collection('users').doc(uid).update({
        updatedAt: new Date(),
        lastLogin: new Date(),
      });
    }

    const userRole = userDoc.exists ? userDoc.data().role : 'user';

    res.json({
      success: true,
      uid,
      email,
      displayName,
      photoURL,
      role: userRole,
      permissions: getPermissionsByRole(userRole), // Include permissions
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({ error: 'Login failed', details: error.message });
  }
});

// Create user profile after registration (frontend creates auth user)
router.post('/register-profile', async (req, res) => {
  try {
    const { uid, email, displayName } = req.body;

    if (!uid || !email) {
      return res.status(400).json({ error: 'UID and email required' });
    }

    // Create user document in Firestore
    await db.collection('users').doc(uid).set({
      uid,
      email,
      displayName: displayName || email.split('@')[0],
      photoURL: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      role: 'user',
    });

    res.json({
      success: true,
      uid,
      email,
      displayName: displayName || email.split('@')[0],
      role: 'user',
      permissions: getPermissionsByRole('user'), // Include permissions
      message: 'Profile created successfully',
    });
  } catch (error) {
    console.error('Profile creation error:', error);
    res.status(400).json({ error: 'Failed to create profile', details: error.message });
  }
});

// Logout (optional - mainly for frontend)
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logout successful' });
});

module.exports = router;
