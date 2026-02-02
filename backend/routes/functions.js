const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authenticate');
const { db } = require('../config/firebase');

// Get all functions
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('FUN_VIEW')) {
      return res.status(403).json({ error: 'Permission denied: FUN_VIEW required' });
    }

    const snapshot = await db.collection('functions').orderBy('createdAt', 'desc').get();
    const functions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(functions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create function
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('FUN_EDIT')) {
      return res.status(403).json({ error: 'Permission denied: FUN_EDIT required' });
    }

    const { name, description } = req.body;
    const newFunction = {
      name,
      description,
      // moduleId is no longer required here as relationship is stored in Module
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: req.userId
    };
    const docRef = await db.collection('functions').add(newFunction);
    res.json({ id: docRef.id, ...newFunction });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update function
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('FUN_EDIT')) {
      return res.status(403).json({ error: 'Permission denied: FUN_EDIT required' });
    }

    await db.collection('functions').doc(req.params.id).update({ ...req.body, updatedAt: new Date().toISOString() });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete function
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('FUN_DELETE')) {
      return res.status(403).json({ error: 'Permission denied: FUN_DELETE required' });
    }

    await db.collection('functions').doc(req.params.id).delete();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;