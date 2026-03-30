const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { getUserPermissions, getUserRoles } = require('../middleware/authMiddleware');

// Register new user
const register = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password are required.' 
      });
    }

    // Check if user already exists
    const [existingUsers] = await db.query(
      'SELECT id FROM users WHERE username = ?', 
      [username]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ 
        error: 'Username already exists.' 
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert new user
    const [result] = await db.query(
      'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
      [username, hashedPassword, email || null]
    );

    const userId = result.insertId;

    // Assign default 'User' role if exists
    const [defaultRole] = await db.query(
      "SELECT id FROM roles WHERE name = 'User'"
    );

    if (defaultRole.length > 0) {
      await db.query(
        'INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)',
        [userId, defaultRole[0].id]
      );
    }

    res.status(201).json({
      message: 'User registered successfully.',
      userId: userId,
      username: username
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      error: 'Error registering user.' 
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('Login attempt:', { username, passwordLength: password?.length });

    // Validation
    if (!username || !password) {
      return res.status(400).json({
        error: 'Username and password are required.'
      });
    }

    // Find user by username
    console.log('Querying database for user:', username);
    const [users] = await db.query(
      'SELECT id, username, password, email FROM users WHERE username = ?',
      [username]
    );

    console.log('Query result:', users.length, 'users found');

    if (users.length === 0) {
      return res.status(401).json({
        error: 'Invalid username or password.'
      });
    }

    const user = users[0];

    // Verify password
    console.log('Verifying password...');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('Password verification failed');
      return res.status(401).json({
        error: 'Invalid username or password.'
      });
    }

    console.log('Password verified for user:', user.username);

    // Get user roles and permissions
    console.log('Fetching user roles for user ID:', user.id);
    const roles = await getUserRoles(user.id);
    console.log('User roles fetched:', roles);
    
    console.log('Fetching user permissions for user ID:', user.id);
    const permissions = await getUserPermissions(user.id);
    console.log('User permissions fetched:', permissions);

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '1h' }
    );

    console.log('Login successful, sending response...');

    res.json({
      message: 'Login successful.',
      token: token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      roles: roles.map(r => r.name),
      permissions: permissions
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Error logging in: ' + error.message
    });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [users] = await db.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        error: 'User not found.' 
      });
    }

    const user = users[0];
    const roles = await getUserRoles(userId);
    const permissions = await getUserPermissions(userId);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.created_at
      },
      roles: roles,
      permissions: permissions
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      error: 'Error getting profile.' 
    });
  }
};

module.exports = {
  register,
  login,
  getProfile
};
