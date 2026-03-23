const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { verifyToken, checkPermission } = require('../middleware/authMiddleware');

// All routes are protected
router.use(verifyToken);

// GET /api/roles - Get all roles (requires VIEW_ROLES permission)
router.get('/', checkPermission('VIEW_ROLES'), roleController.getAllRoles);

// GET /api/roles/:id - Get role by ID (requires VIEW_ROLES permission)
router.get('/:id', checkPermission('VIEW_ROLES'), roleController.getRoleById);

// POST /api/roles - Create new role (requires CREATE_ROLE permission)
router.post('/', checkPermission('CREATE_ROLE'), roleController.createRole);

// PUT /api/roles/:id - Update role (requires EDIT_ROLE permission)
router.put('/:id', checkPermission('EDIT_ROLE'), roleController.updateRole);

// DELETE /api/roles/:id - Delete role (requires DELETE_ROLE permission)
router.delete('/:id', checkPermission('DELETE_ROLE'), roleController.deleteRole);

// POST /api/roles/:id/permissions - Assign permissions to role
router.post('/:id/permissions', checkPermission('EDIT_ROLE'), roleController.assignPermissions);

// GET /api/roles/:id/permissions - Get role permissions
router.get('/:id/permissions', checkPermission('VIEW_ROLES'), roleController.getRolePermissions);

module.exports = router;
