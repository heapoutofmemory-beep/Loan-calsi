const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authenticate');
const { db } = require('../config/firebase');

// Get all modules
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('MODULE_VIEW')) {
      return res.status(403).json({ error: 'Permission denied: MODULE_VIEW required' });
    }

    const snapshot = await db.collection('modules').orderBy('createdAt', 'desc').get();
    const modules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(modules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create module
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('MODULE_EDIT')) {
      return res.status(403).json({ error: 'Permission denied: MODULE_EDIT required' });
    }

    const { name, description, functions } = req.body;
    const newModule = {
      name,
      description,
      functions: functions || [], // Save list of function IDs
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: req.userId
    };
    const docRef = await db.collection('modules').add(newModule);
    res.json({ id: docRef.id, ...newModule });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update module
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('MODULE_EDIT')) {
      return res.status(403).json({ error: 'Permission denied: MODULE_EDIT required' });
    }

    const { name, description, functions } = req.body;
    await db.collection('modules').doc(req.params.id).update({ name, description, functions, updatedAt: new Date().toISOString() });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete module
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (!req.userPermissions.includes('MODULE_DELETE')) {
      return res.status(403).json({ error: 'Permission denied: MODULE_DELETE required' });
    }

    const moduleId = req.params.id;
    const force = req.query.force === 'true';

    // Check for dependent functions
    const functionsSnapshot = await db.collection('functions').where('moduleId', '==', moduleId).get();

    if (!functionsSnapshot.empty && !force) {
      return res.status(409).json({ 
        error: 'Module has dependent functions', 
        dependencyCount: functionsSnapshot.size,
        requiresConfirmation: true 
      });
    }

    const batch = db.batch();

    // Delete dependent functions if they exist (Cascade Delete)
    functionsSnapshot.docs.forEach(doc => batch.delete(doc.ref));

    // Delete the module itself
    batch.delete(db.collection('modules').doc(moduleId));

    await batch.commit();
    res.json({ success: true, message: 'Module and dependencies deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;