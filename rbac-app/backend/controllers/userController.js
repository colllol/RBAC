const bcrypt = require('bcrypt');
const db = require('../config/database');
const { getUserPermissions, getUserRoles } = require('../middleware/authMiddleware');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT u.id, u.username, u.email, u.created_at, u.updated_at
      FROM users u
      ORDER BY u.id
    `);

    // Get roles for each user
    const usersWithRoles = await Promise.all(
      users.map(async (user) => {
        const roles = await getUserRoles(user.id);
        return {
          ...user,
          roles: roles.map(r => r.name)
        };
      })
    );

    res.json({ users: usersWithRoles });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Error fetching users.' });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    const [users] = await db.query(
      'SELECT id, username, email, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = users[0];
    const roles = await getUserRoles(userId);
    const permissions = await getUserPermissions(userId);

    res.json({
      user: {
        ...user,
        roles: roles.map(r => r.name),
        permissions: permissions
      }
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ error: 'Error fetching user.' });
  }
};

// Create new user
const createUser = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    // Check if user exists
    const [existingUsers] = await db.query(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'Username already exists.' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
      [username, hashedPassword, email || null]
    );

    res.status(201).json({
      message: 'User created successfully.',
      userId: result.insertId,
      username: username
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Error creating user.' });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const { username, password, email } = req.body;

    // Check if user exists
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Build update query
    const updates = [];
    const values = [];

    if (username) {
      // Check if new username is taken by another user
      const [existingUsers] = await db.query(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [username, userId]
      );
      if (existingUsers.length > 0) {
        return res.status(409).json({ error: 'Username already exists.' });
      }
      updates.push('username = ?');
      values.push(username);
    }

    if (password) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      updates.push('password = ?');
      values.push(hashedPassword);
    }

    if (email !== undefined) {
      updates.push('email = ?');
      values.push(email);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(userId);

    await db.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: 'User updated successfully.' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Error updating user.' });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Check if user exists
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Delete user (cascade will handle user_roles)
    await db.query('DELETE FROM users WHERE id = ?', [userId]);

    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Error deleting user.' });
  }
};

// Assign roles to user
const assignRoles = async (req, res) => {
  try {
    const userId = req.params.id;
    const { roleIds } = req.body;

    if (!Array.isArray(roleIds)) {
      return res.status(400).json({ error: 'roleIds array is required.' });
    }

    // Check if user exists
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Remove existing roles
    await db.query('DELETE FROM user_roles WHERE user_id = ?', [userId]);

    // Add new roles only if roleIds is not empty
    if (roleIds.length > 0) {
      const insertValues = roleIds.map(() => '(?, ?)');
      const flatValues = roleIds.flatMap(roleId => [userId, roleId]);
      await db.query(
        `INSERT INTO user_roles (user_id, role_id) VALUES ${insertValues.join(', ')}`,
        flatValues
      );
    }

    res.json({ message: 'Roles assigned successfully.' });
  } catch (error) {
    console.error('Assign roles error:', error);
    res.status(500).json({ error: 'Error assigning roles.' });
  }
};

// Get user roles
const getUserRolesEndpoint = async (req, res) => {
  try {
    const userId = req.params.id;
    const roles = await getUserRoles(userId);

    res.json({ roles: roles });
  } catch (error) {
    console.error('Get user roles error:', error);
    res.status(500).json({ error: 'Error fetching user roles.' });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  assignRoles,
  getUserRolesEndpoint
};
