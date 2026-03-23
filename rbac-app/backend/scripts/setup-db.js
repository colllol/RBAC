const bcrypt = require('bcrypt');
const db = require('../config/database');

async function setupDatabase() {
    try {
        console.log('Setting up database...');

        // Generate password hashes
        const adminHash = await bcrypt.hash('admin123', 10);
        const managerHash = await bcrypt.hash('manager123', 10);
        const userHash = await bcrypt.hash('user123', 10);

        console.log('Password hashes generated:');
        console.log('Admin hash:', adminHash);
        console.log('Manager hash:', managerHash);
        console.log('User hash:', userHash);

        // Disable foreign key checks
        await db.query('SET FOREIGN_KEY_CHECKS = 0');

        // Truncate tables (resets auto-increment)
        await db.query('TRUNCATE TABLE role_permissions');
        await db.query('TRUNCATE TABLE user_roles');
        await db.query('TRUNCATE TABLE users');
        await db.query('TRUNCATE TABLE permissions');
        await db.query('TRUNCATE TABLE roles');
        console.log('Truncated all tables');

        // Re-enable foreign key checks
        await db.query('SET FOREIGN_KEY_CHECKS = 1');

        // Insert roles
        const [rolesResult] = await db.query(`
            INSERT INTO roles (name, description) VALUES
            ('Admin', 'Full system access'),
            ('Manager', 'Can manage users and view reports'),
            ('User', 'Basic user access')
        `);
        console.log('Created roles:', rolesResult.affectedRows);

        // Insert permissions
        const [permsResult] = await db.query(`
            INSERT INTO permissions (name, description) VALUES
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
        console.log('Created permissions:', permsResult.affectedRows);

        // Assign all 17 permissions to Admin role (role_id=1)
        let adminQueries = '';
        for (let i = 1; i <= 17; i++) {
            adminQueries += `(1, ${i}),`;
        }
        await db.query(`INSERT INTO role_permissions (role_id, permission_id) VALUES ${adminQueries.slice(0, -1)}`);
        console.log('Admin permissions assigned: 17');

        // Assign permissions to Manager role (role_id=2)
        // VIEW_DASHBOARD(1), VIEW_USERS(5), EDIT_USER(3), VIEW_ROLES(9), VIEW_PRODUCTS(17), CREATE_PRODUCT(14), EDIT_PRODUCT(15)
        await db.query(`
            INSERT INTO role_permissions (role_id, permission_id) VALUES
            (2, 1), (2, 5), (2, 3), (2, 9), (2, 17), (2, 14), (2, 15)
        `);

        // Assign permissions to User role (role_id=3)
        // VIEW_DASHBOARD(1), VIEW_PRODUCTS(17)
        await db.query(`
            INSERT INTO role_permissions (role_id, permission_id) VALUES
            (3, 1), (3, 17)
        `);
        console.log('Assigned permissions to roles');

        // Insert users with hashed passwords
        await db.query(`
            INSERT INTO users (username, password, email) VALUES
            (?, ?, 'admin@example.com'),
            (?, ?, 'manager@example.com'),
            (?, ?, 'user@example.com')
        `, ['admin', adminHash, 'manager', managerHash, 'user', userHash]);
        console.log('Created users');

        // Assign roles to users (admin=1, manager=2, user=3)
        await db.query(`
            INSERT INTO user_roles (user_id, role_id) VALUES
            (1, 1),  -- admin -> Admin role
            (2, 2),  -- manager -> Manager role
            (3, 3)   -- user -> User role
        `);
        console.log('Assigned roles to users');

        console.log('\nDatabase setup complete!');
        console.log('\nLogin credentials:');
        console.log('  Admin:    admin / admin123');
        console.log('  Manager:  manager / manager123');
        console.log('  User:     user / user123');

        process.exit(0);
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
}

setupDatabase();
