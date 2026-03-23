const db = require('../config/database');

// Get all permissions
const getAllPermissions = async (req, res) => {
  try {
    const [permissions] = await db.query(`
      SELECT p.*, COUNT(rp.role_id) as role_count
      FROM permissions p
      LEFT JOIN role_permissions rp ON p.id = rp.permission_id
      GROUP BY p.id
      ORDER BY p.id
    `);

    res.json({ permissions: permissions });
  } catch (error) {
    console.error('Get all permissions error:', error);
    res.status(500).json({ error: 'Error fetching permissions.' });
  }
};

// Get permission by ID
const getPermissionById = async (req, res) => {
  try {
    const permissionId = req.params.id;

    const [perms] = await db.query(
      'SELECT * FROM permissions WHERE id = ?',
      [permissionId]
    );

    if (perms.length === 0) {
      return res.status(404).json({ error: 'Permission not found.' });
    }

    const permission = perms[0];

    // Get roles with this permission
    const [roles] = await db.query(`
      SELECT r.id, r.name, r.description
      FROM roles r
      INNER JOIN role_permissions rp ON r.id = rp.role_id
      WHERE rp.permission_id = ?
    `, [permissionId]);

    res.json({
      permission: {
        ...permission,
        roles: roles
      }
    });
  } catch (error) {
    console.error('Get permission by ID error:', error);
    res.status(500).json({ error: 'Error fetching permission.' });
  }
};

// Create new permission
const createPermission = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Permission name is required.' });
    }

    // Check if permission exists
    const [existingPermissions] = await db.query(
      'SELECT id FROM permissions WHERE name = ?',
      [name]
    );

    if (existingPermissions.length > 0) {
      return res.status(409).json({ error: 'Permission already exists.' });
    }

    // Insert permission
    const [result] = await db.query(
      'INSERT INTO permissions (name, description) VALUES (?, ?)',
      [name, description || null]
    );

    res.status(201).json({
      message: 'Permission created successfully.',
      permissionId: result.insertId,
      name: name
    });
  } catch (error) {
    console.error('Create permission error:', error);
    res.status(500).json({ error: 'Error creating permission.' });
  }
};

// Update permission
const updatePermission = async (req, res) => {
  try {
    const permissionId = req.params.id;
    const { name, description } = req.body;

    // Check if permission exists
    const [perms] = await db.query(
      'SELECT id FROM permissions WHERE id = ?',
      [permissionId]
    );

    if (perms.length === 0) {
      return res.status(404).json({ error: 'Permission not found.' });
    }

    // Check if new name is taken
    if (name) {
      const [existingPermissions] = await db.query(
        'SELECT id FROM permissions WHERE name = ? AND id != ?',
        [name, permissionId]
      );
      if (existingPermissions.length > 0) {
        return res.status(409).json({ error: 'Permission name already exists.' });
      }
    }

    // Build update query
    const updates = [];
    const values = [];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }

    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(permissionId);

    await db.query(
      `UPDATE permissions SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: 'Permission updated successfully.' });
  } catch (error) {
    console.error('Update permission error:', error);
    res.status(500).json({ error: 'Error updating permission.' });
  }
};

// Delete permission
const deletePermission = async (req, res) => {
  try {
    const permissionId = req.params.id;

    // Check if permission exists
    const [perms] = await db.query(
      'SELECT id FROM permissions WHERE id = ?',
      [permissionId]
    );

    if (perms.length === 0) {
      return res.status(404).json({ error: 'Permission not found.' });
    }

    // Delete permission (cascade will handle role_permissions)
    await db.query('DELETE FROM permissions WHERE id = ?', [permissionId]);

    res.json({ message: 'Permission deleted successfully.' });
  } catch (error) {
    console.error('Delete permission error:', error);
    res.status(500).json({ error: 'Error deleting permission.' });
  }
};

module.exports = {
  getAllPermissions,
  getPermissionById,
  createPermission,
  updatePermission,
  deletePermission
};
