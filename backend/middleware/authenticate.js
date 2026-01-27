const jwt = require('jsonwebtoken');
const { auth, db } = require('../config/firebase');

const userPermissions = [
  "canAccessLoanCalculator",
  "canUploadFiles",
  "canDownloadFiles",
  "canDeleteOwnFiles"
];

const adminPermissions = [
  ...userPermissions,
  "canViewAllUsers",
  "canEditUserRole",
  "canDeleteUser",
  "canManageRoles",
  "canAccessReports"
];

const getPermissionsByRole = (role) => {
  if (role === 'admin') {
    return adminPermissions;
  }
  return userPermissions;
};

const authenticateToken = async (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    // Verify Firebase ID token
    const decodedToken = await auth.verifyIdToken(token);
    req.userId = decodedToken.uid;

    // Fetch user document to get role and permissions
    const userDoc = await db.collection('users').doc(req.userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    req.userRole = userData.role || 'user';
    req.userPermissions = getPermissionsByRole(req.userRole);

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticateToken };
