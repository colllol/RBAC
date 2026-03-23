const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const { verifyToken, checkPermission } = require('../middleware/authMiddleware');

// All routes are protected
router.use(verifyToken);

// GET /api/permissions - Get all permissions (requires VIEW_PERMISSIONS permission)
router.get('/', checkPermission('VIEW_PERMISSIONS'), permissionController.getAllPermissions);

// GET /api/permissions/:id - Get permission by ID (requires VIEW_PERMISSIONS permission)
router.get('/:id', checkPermission('VIEW_PERMISSIONS'), permissionController.getPermissionById);

// POST /api/permissions - Create new permission (requires CREATE_PERMISSION permission)
router.post('/', checkPermission('CREATE_PERMISSION'), permissionController.createPermission);

// PUT /api/permissions/:id - Update permission (requires EDIT_PERMISSION permission)
router.put('/:id', checkPermission('EDIT_PERMISSION'), permissionController.updatePermission);

// DELETE /api/permissions/:id - Delete permission (requires DELETE_PERMISSION permission)
router.delete('/:id', checkPermission('DELETE_PERMISSION'), permissionController.deletePermission);

module.exports = router;
