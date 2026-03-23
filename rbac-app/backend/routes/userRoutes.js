const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, checkPermission } = require('../middleware/authMiddleware');

// All routes are protected
router.use(verifyToken);

// GET /api/users - Get all users (requires VIEW_USERS permission)
router.get('/', checkPermission('VIEW_USERS'), userController.getAllUsers);

// GET /api/users/:id - Get user by ID (requires VIEW_USERS permission)
router.get('/:id', checkPermission('VIEW_USERS'), userController.getUserById);

// POST /api/users - Create new user (requires CREATE_USER permission)
router.post('/', checkPermission('CREATE_USER'), userController.createUser);

// PUT /api/users/:id - Update user (requires EDIT_USER permission)
router.put('/:id', checkPermission('EDIT_USER'), userController.updateUser);

// DELETE /api/users/:id - Delete user (requires DELETE_USER permission)
router.delete('/:id', checkPermission('DELETE_USER'), userController.deleteUser);

// POST /api/users/:id/roles - Assign roles to user
router.post('/:id/roles', checkPermission('EDIT_USER'), userController.assignRoles);

// GET /api/users/:id/roles - Get user roles
router.get('/:id/roles', checkPermission('VIEW_USERS'), userController.getUserRolesEndpoint);

module.exports = router;
