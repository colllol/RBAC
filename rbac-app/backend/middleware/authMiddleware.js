const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Verify JWT token middleware
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Access denied. No token provided.' 
      });
    }

    const token = authHeader.split(' ')[1];
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expired. Please login again.' 
      });
    }
    return res.status(401).json({ 
      error: 'Invalid token.' 
    });
  }
};

// Check if user has specific role
const checkRole = (...roles) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      
      const [userRoles] = await db.query(`
        SELECT r.name FROM roles r
        INNER JOIN user_roles ur ON r.id = ur.role_id
        WHERE ur.user_id = ?
      `, [userId]);
      
      const userRoleNames = userRoles.map(r => r.name);
      
      const hasRole = roles.some(role => userRoleNames.includes(role));
      
      if (!hasRole) {
        return res.status(403).json({ 
          error: 'Access denied. Insufficient role.' 
        });
      }
      
      req.user.roles = userRoleNames;
      next();
    } catch (error) {
      console.error('Check role error:', error);
      return res.status(500).json({ 
        error: 'Error checking role permissions.' 
      });
    }
  };
};

// Check if user has specific permission
const checkPermission = (...permissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      
      const [userPermissions] = await db.query(`
        SELECT DISTINCT p.name FROM permissions p
        INNER JOIN role_permissions rp ON p.id = rp.permission_id
        INNER JOIN user_roles ur ON rp.role_id = ur.role_id
        WHERE ur.user_id = ?
      `, [userId]);
      
      const userPermissionNames = userPermissions.map(p => p.name);
      
      const hasPermission = permissions.some(perm => userPermissionNames.includes(perm));
      
      if (!hasPermission) {
        return res.status(403).json({ 
          error: 'Access denied. Insufficient permissions.' 
        });
      }
      
      req.user.permissions = userPermissionNames;
      next();
    } catch (error) {
      console.error('Check permission error:', error);
      return res.status(500).json({ 
        error: 'Error checking permissions.' 
      });
    }
  };
};

// Get user permissions helper function
const getUserPermissions = async (userId) => {
  try {
    const [permissions] = await db.query(`
      SELECT DISTINCT p.name FROM permissions p
      INNER JOIN role_permissions rp ON p.id = rp.permission_id
      INNER JOIN user_roles ur ON rp.role_id = ur.role_id
      WHERE ur.user_id = ?
    `, [userId]);
    
    return permissions.map(p => p.name);
  } catch (error) {
    console.error('Get user permissions error:', error);
    return [];
  }
};

// Get user roles helper function
const getUserRoles = async (userId) => {
  try {
    const [roles] = await db.query(`
      SELECT r.id, r.name, r.description FROM roles r
      INNER JOIN user_roles ur ON r.id = ur.role_id
      WHERE ur.user_id = ?
    `, [userId]);
    
    return roles;
  } catch (error) {
    console.error('Get user roles error:', error);
    return [];
  }
};

module.exports = {
  verifyToken,
  checkRole,
  checkPermission,
  getUserPermissions,
  getUserRoles
};
