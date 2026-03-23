// Database initialization script
// Creates schema and default users with proper bcrypt passwords
// Usage: node scripts/init-db.js

const bcrypt = require('bcrypt');
const db = require('../config/database');

async function initDatabase() {
    try {
        console.log('Initializing database...\n');
        
        // Create tables
        console.log('Creating tables...');
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                email VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL,
                description VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                description VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS user_roles (
                user_id INT NOT NULL,
                role_id INT NOT NULL,
                PRIMARY KEY (user_id, role_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        await db.query(`
            CREATE TABLE IF NOT EXISTS role_permissions (
                role_id INT NOT NULL,
                permission_id INT NOT NULL,
                PRIMARY KEY (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        
        console.log('✓ Tables created\n');
        
        // Insert roles
        console.log('Inserting roles...');
        await db.query(`INSERT IGNORE INTO roles (name, description) VALUES
            ('Admin', 'Full system access'),
            ('Manager', 'Can manage users and view reports'),
            ('User', 'Basic user access')
        `);
        console.log('✓ Roles inserted\n');
        
        // Insert permissions
        console.log('Inserting permissions...');
        await db.query(`INSERT IGNORE INTO permissions (name, description) VALUES
            ('VIEW_DASHBOARD', 'Can view dashboard'),
            ('CREATE_USER', 'Can create new users'),
            ('EDIT_USER', 'Can edit users'),
            ('DELETE_USER', 'Can delete users'),
            ('VIEW_USERS', 'Can view user list'),
            ('CREATE_ROLE', 'Can create new roles'),
            ('EDIT_ROLE', 'Can edit roles'),
            ('DELETE_ROLE', 'Can delete roles'),
            ('VIEW_ROLES', 'Can view roles'),
            ('CREATE_PERMISSION', 'Can create new permissions'),
            ('EDIT_PERMISSION', 'Can edit permissions'),
            ('DELETE_PERMISSION', 'Can delete permissions'),
            ('VIEW_PERMISSIONS', 'Can view permissions'),
            ('CREATE_PRODUCT', 'Can create products'),
            ('EDIT_PRODUCT', 'Can edit products'),
            ('DELETE_PRODUCT', 'Can delete products'),
            ('VIEW_PRODUCTS', 'Can view products')
        `);
        console.log('✓ Permissions inserted\n');
        
        // Assign permissions to Admin role
        console.log('Assigning permissions to roles...');
        await db.query(`
            INSERT IGNORE INTO role_permissions (role_id, permission_id)
            SELECT 1, id FROM permissions
        `);
        
        // Assign permissions to Manager role
        await db.query(`
            INSERT IGNORE INTO role_permissions (role_id, permission_id)
            SELECT 2, id FROM permissions WHERE name IN (
                'VIEW_DASHBOARD', 'VIEW_USERS', 'EDIT_USER', 'VIEW_ROLES', 
                'VIEW_PRODUCTS', 'CREATE_PRODUCT', 'EDIT_PRODUCT'
            )
        `);
        
        // Assign permissions to User role
        await db.query(`
            INSERT IGNORE INTO role_permissions (role_id, permission_id)
            SELECT 3, id FROM permissions WHERE name IN (
                'VIEW_DASHBOARD', 'VIEW_PRODUCTS'
            )
        `);
        console.log('✓ Role permissions assigned\n');
        
        // Create default users with bcrypt passwords
        console.log('Creating default users...');
        const saltRounds = 10;
        const adminHash = await bcrypt.hash('admin123', saltRounds);
        const managerHash = await bcrypt.hash('manager123', saltRounds);
        const userHash = await bcrypt.hash('user123', saltRounds);
        
        // Insert or update users
        await db.query(`
            INSERT INTO users (username, password, email) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, ['admin', adminHash, 'admin@example.com']);
        
        await db.query(`
            INSERT INTO users (username, password, email) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, ['manager', managerHash, 'manager@example.com']);
        
        await db.query(`
            INSERT INTO users (username, password, email) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, ['user', userHash, 'user@example.com']);
        
        console.log('✓ Users created with passwords\n');
        
        // Assign roles to users
        console.log('Assigning roles to users...');
        
        // Get user IDs
        const [adminUsers] = await db.query('SELECT id FROM users WHERE username = ?', ['admin']);
        const [managerUsers] = await db.query('SELECT id FROM users WHERE username = ?', ['manager']);
        const [regularUsers] = await db.query('SELECT id FROM users WHERE username = ?', ['user']);
        
        const adminId = adminUsers[0]?.id;
        const managerId = managerUsers[0]?.id;
        const userId = regularUsers[0]?.id;
        
        if (adminId) {
            await db.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, 1)', [adminId]);
        }
        if (managerId) {
            await db.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, 2)', [managerId]);
        }
        if (userId) {
            await db.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, 3)', [userId]);
        }
        
        console.log('✓ User roles assigned\n');
        
        console.log('========================================');
        console.log('Database initialized successfully!');
        console.log('========================================');
        console.log('\nDefault login credentials:');
        console.log('  Username: admin    Password: admin123');
        console.log('  Username: manager  Password: manager123');
        console.log('  Username: user     Password: user123');
        console.log('\n========================================\n');
        
        process.exit(0);
    } catch (error) {
        console.error('Error initializing database:', error.message);
        console.error('\nMake sure:');
        console.error('  1. MySQL is running');
        console.error('  2. Database credentials in .env are correct');
        console.error('  3. Database "rbac_db" exists (create with: CREATE DATABASE rbac_db;)');
        process.exit(1);
    }
}

initDatabase();
