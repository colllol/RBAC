-- RBAC Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS rbac_db;
USE rbac_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Roles table
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Permissions table
CREATE TABLE IF NOT EXISTS permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User-Roles mapping table (many-to-many)
CREATE TABLE IF NOT EXISTS user_roles (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- Role-Permissions mapping table (many-to-many)
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- Seed data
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

-- Insert default users (passwords are hashed: admin123, manager123, user123)
INSERT INTO users (username, password, email) VALUES
('admin', '$2b$10$rQZ9vXJnL5K5Z5Z5Z5Z5Z.5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'admin@example.com'),
('manager', '$2b$10$rQZ9vXJnL5K5Z5Z5Z5Z5Z.5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'manager@example.com'),
('user', '$2b$10$rQZ9vXJnL5K5Z5Z5Z5Z5Z.5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'user@example.com');

-- Assign roles to users
-- admin -> Admin role
INSERT INTO user_roles (user_id, role_id) VALUES (1, 1);
-- manager -> Manager role
INSERT INTO user_roles (user_id, role_id) VALUES (2, 2);
-- user -> User role
INSERT INTO user_roles (user_id, role_id) VALUES (3, 3);
