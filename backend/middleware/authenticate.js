const { auth, db } = require('../config/firebase'); // Removed jwt as it's not used here

// --- Helper: Get Permissions from Role (Static) ---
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

const authenticateToken = async (req, res, next) => {
  const sessionCookie = req.cookies?.session || '';

  if (!sessionCookie) {
    return res.status(401).json({ error: 'Unauthorized: Session cookie not found' });
  }

  try {
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true /* checkRevoked */);
    req.decodedClaims = decodedClaims; // Attach session object
    req.userId = decodedClaims.uid;

    // OPTIMIZATION: Check if claims exist in the cookie to avoid DB call
    if (decodedClaims.role && decodedClaims.permissions) {
      // Use "Local Context" from Cookie
      req.userRole = decodedClaims.role;
      req.userPermissions = decodedClaims.permissions;
      req.user = {
        uid: decodedClaims.uid,
        email: decodedClaims.email,
        displayName: decodedClaims.name, // Standard claim
        photoURL: decodedClaims.picture, // Standard claim
        role: decodedClaims.role,
        permissions: decodedClaims.permissions,
        modules: decodedClaims.modules || []
      };
    } else {
      // Fallback: Fetch from DB if cookie is old or missing claims
      const userDoc = await db.collection('users').doc(req.userId).get();
      if (!userDoc.exists) {
        res.clearCookie('session');
        return res.status(401).json({ error: 'Unauthorized: User profile not found' });
      }
      const userData = userDoc.data();
      req.userRole = userData.role || 'user';
      
      // Calculate permissions dynamically
      let permissions = await getRolePermissions(req.userRole);

      if (userData.modules && userData.modules.length > 0) {
        const modulePermissions = await getPermissionsFromModules(userData.modules);
        permissions = [...new Set([...permissions, ...modulePermissions])];
      }

      req.userPermissions = permissions;
      req.user = { ...userData, permissions };
    }
    next();
  } catch (error) {
    console.error('Authentication error (Session Cookie):', error);
    res.clearCookie('session'); // Clear invalid or expired session cookie
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

module.exports = { authenticateToken };
