-- RBAC Database Setup Script
-- Create database
CREATE DATABASE IF NOT EXISTS rbac_db;
USE rbac_db;

-- Drop existing tables (in reverse order of dependencies)
DROP TABLE IF EXISTS role_permissions;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Roles table
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Permissions table
CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User-Roles mapping table (many-to-many)
CREATE TABLE user_roles (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Role-Permissions mapping table (many-to-many)
CREATE TABLE role_permissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert roles
INSERT INTO roles (name, description) VALUES
('Admin', 'Full system access'),
('Manager', 'Can manage users and view reports'),
('User', 'Basic user access');

-- Insert permissions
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
('VIEW_PRODUCTS', 'Can view products');

-- Assign permissions to Admin role (all permissions)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Assign permissions to Manager role
INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE name IN (
    'VIEW_DASHBOARD', 'VIEW_USERS', 'EDIT_USER', 'VIEW_ROLES', 
    'VIEW_PRODUCTS', 'CREATE_PRODUCT', 'EDIT_PRODUCT'
);

-- Assign permissions to User role
INSERT INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE name IN (
    'VIEW_DASHBOARD', 'VIEW_PRODUCTS'
);

-- Assign roles to users (users will be created via API or setup script)
-- Note: Password hashes must be generated using bcrypt

SELECT 'Database schema created successfully!' AS status;
SELECT 'Run: node backend/scripts/init-db.js to create users with proper passwords' AS next_step;
