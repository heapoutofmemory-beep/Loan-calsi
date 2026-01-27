const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticateToken } = require('../middleware/authenticate');
const { storage } = require('../config/firebase');

const upload = multer({ storage: multer.memoryStorage() });

// Upload file to Firebase Storage
router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const path = req.body.path || `uploads/${req.userId}/${Date.now()}_${req.file.originalname}`;
    const bucket = storage.bucket();

    const file = bucket.file(path);
    await file.save(req.file.buffer, {
      metadata: {
        contentType: req.file.mimetype,
        metadata: {
          userId: req.userId,
          uploadedAt: new Date().toISOString(),
        },
      },
    });

    const [url] = await file.getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      success: true,
      path,
      url,
      message: 'File uploaded successfully',
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file', details: error.message });
  }
});

// Download file from Firebase Storage
router.get('/download', authenticateToken, async (req, res) => {
  try {
    const { path } = req.query;

    if (!path) {
      return res.status(400).json({ error: 'Path parameter required' });
    }

    const bucket = storage.bucket();
    const file = bucket.file(path);

    const [data] = await file.download();
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(data);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to download file', details: error.message });
  }
});

// Delete file from Firebase Storage
router.delete('/delete', authenticateToken, async (req, res) => {
  try {
    const { path } = req.body;

    if (!path) {
      return res.status(400).json({ error: 'Path parameter required' });
    }

    const bucket = storage.bucket();
    const file = bucket.file(path);

    await file.delete();

    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Failed to delete file', details: error.message });
  }
});

// List files in a directory
router.get('/list', authenticateToken, async (req, res) => {
  try {
    const { path = '' } = req.query;

    const bucket = storage.bucket();
    const [files] = await bucket.getFiles({ prefix: path });

    const fileList = files.map(file => ({
      name: file.name,
      size: file.metadata.size,
      contentType: file.metadata.contentType,
      updated: file.metadata.updated,
    }));

    res.json({ success: true, files: fileList });
  } catch (error) {
    console.error('List error:', error);
    res.status(500).json({ error: 'Failed to list files', details: error.message });
  }
});

module.exports = router;
