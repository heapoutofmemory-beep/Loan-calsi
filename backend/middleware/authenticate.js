const { auth, db } = require('../config/firebase'); // Removed jwt as it's not used here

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

  if (!sessionCookie) {
    return res.status(401).json({ error: 'Unauthorized: Session cookie not found' });
  }

  try {
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true /* checkRevoked */);
    req.userId = decodedClaims.uid;

    const userDoc = await db.collection('users').doc(req.userId).get();
    if (!userDoc.exists) {
      // If user document is not found, clear cookie and return unauthorized
      res.clearCookie('session');
      return res.status(401).json({ error: 'Unauthorized: User profile not found' });
    }
    const userData = userDoc.data();
    req.userRole = userData.role || 'user';
    req.userPermissions = getPermissionsByRole(req.userRole);
    next();
  } catch (error) {
    console.error('Authentication error (Session Cookie):', error);
    res.clearCookie('session'); // Clear invalid or expired session cookie
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

module.exports = { authenticateToken };

