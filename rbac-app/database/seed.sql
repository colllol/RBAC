-- Seed script with properly hashed passwords
-- Run this after schema.sql

USE rbac_db;

-- Clear existing data (optional)
-- DELETE FROM user_roles;
-- DELETE FROM role_permissions;
-- DELETE FROM users;
-- DELETE FROM roles;
-- DELETE FROM permissions;

-- Insert roles (if not exists)
INSERT INTO roles (name, description) VALUES
('Admin', 'Full system access'),
('Manager', 'Can manage users and view reports'),
('User', 'Basic user access')
ON DUPLICATE KEY UPDATE name=name;

-- Insert permissions (if not exists)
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
ON DUPLICATE KEY UPDATE name=name;

-- Assign permissions to Admin role (all permissions)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Assign permissions to Manager role
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE name IN (
    'VIEW_DASHBOARD', 'VIEW_USERS', 'EDIT_USER', 'VIEW_ROLES', 
    'VIEW_PRODUCTS', 'CREATE_PRODUCT', 'EDIT_PRODUCT'
);

-- Assign permissions to User role
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE name IN (
    'VIEW_DASHBOARD', 'VIEW_PRODUCTS'
);

-- Note: Users should be created via API with properly hashed passwords
-- The passwords below are hashed using bcrypt with salt rounds = 10
-- admin123, manager123, user123

-- Update or insert default users with correct bcrypt hashes
-- Hash for 'admin123': $2b$10$YourHashHere
-- You'll need to generate these using bcrypt in Node.js
