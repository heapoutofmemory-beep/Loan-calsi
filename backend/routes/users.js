const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authenticate');
const { db, storage } = require('../config/firebase');

// --- Helper: Get Permissions from Role (Firestore) ---
const getRolePermissions = async (role) => {
  if (role === 'admin') {
    return [
      "canAccessLoanCalculator",
      "USER_DELETE", "USER_EDIT", "USER_VIEW",
      "MODULE_VIEW", "MODULE_DELETE", "MODULE_EDIT",
      "FUN_EDIT", "FUN_DELETE", "FUN_VIEW"
    ];
  }
  return ["canAccessLoanCalculator"];
};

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

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    // User details are already fetched and populated in req.user by authenticateToken middleware
    res.json(req.user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Get all users (admin only)
router.get('/all', authenticateToken, async (req, res) => {
  try {
    // Check if user has permission to view all users
    if (!req.userPermissions.includes('USER_VIEW')) {
      return res.status(403).json({ error: 'Permission denied: USER_VIEW required' });
    }

    // Fetch all users
    const usersSnapshot = await db.collection('users').get();
    
    const users = await Promise.all(usersSnapshot.docs.map(async (doc) => {
      const userData = doc.data();
      const convertedUser = { ...userData }; // Start with a copy of all data

      // Convert Timestamp fields if they exist and are Firestore Timestamps
      if (convertedUser.createdAt && typeof convertedUser.createdAt.toDate === 'function') {
        convertedUser.createdAt = convertedUser.createdAt.toDate().toISOString();
      }
      if (convertedUser.updatedAt && typeof convertedUser.updatedAt.toDate === 'function') {
        convertedUser.updatedAt = convertedUser.updatedAt.toDate().toISOString();
      }
      if (convertedUser.lastLogin && typeof convertedUser.lastLogin.toDate === 'function') {
        convertedUser.lastLogin = convertedUser.lastLogin.toDate().toISOString();
      }

      // Calculate permissions from modules
      const role = convertedUser.role || 'user';
      let permissions = await getRolePermissions(role);
      if (convertedUser.modules && convertedUser.modules.length > 0) {
        const modulePermissions = await getPermissionsFromModules(convertedUser.modules);
        permissions = [...new Set([...permissions, ...modulePermissions])];
      }
      convertedUser.permissions = permissions;

      return convertedUser;
    }));

    res.json({
      success: true,
      count: users.length,
      users: users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    });
  } catch (error) {
    console.error('Error fetching all users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { displayName, photoURL, ...otherData } = req.body;
    const updateData = { updatedAt: new Date(), ...otherData };

    if (displayName) updateData.displayName = displayName;
    if (photoURL) updateData.photoURL = photoURL;

    await db.collection('users').doc(req.userId).update(updateData);

    res.json({ success: true, message: 'Profile updated' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Delete user account
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    await db.collection('users').doc(req.userId).delete();
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// Update user role (admin only)
router.put('/:userId/role', authenticateToken, async (req, res) => {
  try {
    // Check if user has permission to edit user roles
    if (!req.userPermissions.includes('USER_EDIT')) {
      return res.status(403).json({ error: 'Permission denied: USER_EDIT required' });
    }

    const { role } = req.body; // New role to assign
    const targetUserId = req.params.userId; // User whose role is being updated

    // 2. Validate the new role
    if (!role || (role !== 'admin' && role !== 'user')) {
      return res.status(400).json({ error: 'Invalid role specified. Role must be "admin" or "user".' });
    }

    // 3. Prevent admin from changing their own role via this endpoint (optional, but good practice)
    if (req.userId === targetUserId) {
        return res.status(400).json({ error: 'Admins cannot change their own role via this endpoint.' });
    }

    // 4. Update the target user's role in Firestore
    const userRef = db.collection('users').doc(targetUserId);
    await userRef.update({ role: role, updatedAt: new Date() });

    res.json({ success: true, message: `User ${targetUserId} role updated to ${role}.` });

  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Update user details (Admin only)
router.put('/:userId', authenticateToken, async (req, res) => {
  try {
    // Check permissions
    if (!req.userPermissions.includes('USER_EDIT')) {
      return res.status(403).json({ error: 'Permission denied: USER_EDIT required' });
    }

    const { displayName, photoURL, modules } = req.body;
    const updateData = { updatedAt: new Date() };
    if (displayName) updateData.displayName = displayName;
    if (photoURL) updateData.photoURL = photoURL;
    if (modules) updateData.modules = modules;

    await db.collection('users').doc(req.params.userId).update(updateData);
    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

module.exports = router;
