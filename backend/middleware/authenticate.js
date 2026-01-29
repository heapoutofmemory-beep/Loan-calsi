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
  const sessionCookie = req.cookies?.session || '';

  if (sessionCookie) {
    try {
      const decodedSessionCookie = await auth.verifySessionCookie(sessionCookie, true /* checkRevoked */);
      req.userId = decodedSessionCookie.uid;

      const userDoc = await db.collection('users').doc(req.userId).get();
      if (!userDoc.exists) {
        return res.status(404).json({ error: 'User not found' });
      }
      const userData = userDoc.data();
      req.userRole = userData.role || 'user';
      req.userPermissions = getPermissionsByRole(req.userRole);
      return next();
    } catch (error) {
      // Session cookie is invalid or revoked, clear it and fall through to ID token check
      console.error('Invalid session cookie:', error);
      res.clearCookie('session');
      // Do not return here, allow falling through to check for ID token
    }
  }

  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    // If no session cookie and no ID token, then authentication fails
    return res.status(401).json({ error: 'Access token required or invalid session' });
  }

  try {
    const decodedToken = await auth.verifyIdToken(token);
    req.userId = decodedToken.uid;

    const userDoc = await db.collection('users').doc(req.userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    const userData = userDoc.data();
    req.userRole = userData.role || 'user';
    req.userPermissions = getPermissionsByRole(req.userRole);

    next();
  } catch (error) {
    console.error('Authentication error (ID Token):', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticateToken };
