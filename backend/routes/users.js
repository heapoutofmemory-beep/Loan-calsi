const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authenticate');
const { db, storage } = require('../config/firebase');

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(userDoc.data());
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Get all users (admin only)
router.get('/all', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userDoc = await db.collection('users').doc(req.userId).get();
    
    if (!userDoc.exists || userDoc.data().role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Fetch all users
    const usersSnapshot = await db.collection('users').get();
    const users = [];
    
    usersSnapshot.forEach((doc) => {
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

      users.push(convertedUser);
    });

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

module.exports = router;
