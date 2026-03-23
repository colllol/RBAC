const db = require('../config/database');

// Get all roles
const getAllRoles = async (req, res) => {
  try {
    const [roles] = await db.query(`
      SELECT r.*, COUNT(ur.user_id) as user_count
      FROM roles r
      LEFT JOIN user_roles ur ON r.id = ur.role_id
      GROUP BY r.id
      ORDER BY r.id
    `);

    // Get permissions for each role
    const rolesWithPermissions = await Promise.all(
      roles.map(async (role) => {
        const [permissions] = await db.query(`
          SELECT p.id, p.name, p.description
          FROM permissions p
          INNER JOIN role_permissions rp ON p.id = rp.permission_id
          WHERE rp.role_id = ?
        `, [role.id]);

        return {
          ...role,
          permissions: permissions
        };
      })
    );

    res.json({ roles: rolesWithPermissions });
  } catch (error) {
    console.error('Get all roles error:', error);
    res.status(500).json({ error: 'Error fetching roles.' });
  }
};

// Get role by ID
const getRoleById = async (req, res) => {
  try {
    const roleId = req.params.id;

    const [roles] = await db.query('SELECT * FROM roles WHERE id = ?', [roleId]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found.' });
    }

    const role = roles[0];

    // Get permissions for this role
    const [permissions] = await db.query(`
      SELECT p.id, p.name, p.description
      FROM permissions p
      INNER JOIN role_permissions rp ON p.id = rp.permission_id
      WHERE rp.role_id = ?
    `, [roleId]);

    // Get users with this role
    const [users] = await db.query(`
      SELECT u.id, u.username, u.email
      FROM users u
      INNER JOIN user_roles ur ON u.id = ur.user_id
      WHERE ur.role_id = ?
    `, [roleId]);

    res.json({
      role: {
        ...role,
        permissions: permissions,
        users: users
      }
    });
  } catch (error) {
    console.error('Get role by ID error:', error);
    res.status(500).json({ error: 'Error fetching role.' });
  }
};

// Create new role
const createRole = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Role name is required.' });
    }

    // Check if role exists
    const [existingRoles] = await db.query(
      'SELECT id FROM roles WHERE name = ?',
      [name]
    );

    if (existingRoles.length > 0) {
      return res.status(409).json({ error: 'Role already exists.' });
    }

    // Insert role
    const [result] = await db.query(
      'INSERT INTO roles (name, description) VALUES (?, ?)',
      [name, description || null]
    );

    res.status(201).json({
      message: 'Role created successfully.',
      roleId: result.insertId,
      name: name
    });
  } catch (error) {
    console.error('Create role error:', error);
    res.status(500).json({ error: 'Error creating role.' });
  }
};

// Update role
const updateRole = async (req, res) => {
  try {
    const roleId = req.params.id;
    const { name, description } = req.body;

    // Check if role exists
    const [roles] = await db.query('SELECT id FROM roles WHERE id = ?', [roleId]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found.' });
    }

    // Check if new name is taken
    if (name) {
      const [existingRoles] = await db.query(
        'SELECT id FROM roles WHERE name = ? AND id != ?',
        [name, roleId]
      );
      if (existingRoles.length > 0) {
        return res.status(409).json({ error: 'Role name already exists.' });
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

    values.push(roleId);

    await db.query(
      `UPDATE roles SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: 'Role updated successfully.' });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Error updating role.' });
  }
};

// Delete role
const deleteRole = async (req, res) => {
  try {
    const roleId = req.params.id;

    // Check if role exists
    const [roles] = await db.query('SELECT id FROM roles WHERE id = ?', [roleId]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found.' });
    }

    // Delete role (cascade will handle role_permissions and user_roles)
    await db.query('DELETE FROM roles WHERE id = ?', [roleId]);

    res.json({ message: 'Role deleted successfully.' });
  } catch (error) {
    console.error('Delete role error:', error);
    res.status(500).json({ error: 'Error deleting role.' });
  }
};

// Assign permissions to role
const assignPermissions = async (req, res) => {
  try {
    const roleId = req.params.id;
    const { permissionIds } = req.body;

    if (!Array.isArray(permissionIds) || permissionIds.length === 0) {
      return res.status(400).json({ error: 'permissionIds array is required.' });
    }

    // Check if role exists
    const [roles] = await db.query('SELECT id FROM roles WHERE id = ?', [roleId]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found.' });
    }

    // Remove existing permissions
    await db.query('DELETE FROM role_permissions WHERE role_id = ?', [roleId]);

    // Add new permissions
    if (permissionIds.length > 0) {
      const insertValues = permissionIds.map(() => '(?, ?)');
      const flatValues = permissionIds.flatMap(permissionId => [roleId, permissionId]);
      await db.query(
        `INSERT INTO role_permissions (role_id, permission_id) VALUES ${insertValues.join(', ')}`,
        flatValues
      );
    }

    res.json({ message: 'Permissions assigned successfully.' });
  } catch (error) {
    console.error('Assign permissions error:', error);
    res.status(500).json({ error: 'Error assigning permissions.' });
  }
};

// Get role permissions
const getRolePermissions = async (req, res) => {
  try {
    const roleId = req.params.id;

    const [permissions] = await db.query(`
      SELECT p.id, p.name, p.description
      FROM permissions p
      INNER JOIN role_permissions rp ON p.id = rp.permission_id
      WHERE rp.role_id = ?
    `, [roleId]);

    res.json({ permissions: permissions });
  } catch (error) {
    console.error('Get role permissions error:', error);
    res.status(500).json({ error: 'Error fetching role permissions.' });
  }
};

module.exports = {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  assignPermissions,
  getRolePermissions
};
