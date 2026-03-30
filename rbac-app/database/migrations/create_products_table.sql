-- Products table migration
USE rbac_db;

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed some sample products
INSERT INTO products (name, description, price, stock, category) VALUES
('Laptop Pro 15', 'High-performance laptop with 16GB RAM and 512GB SSD', 1299.99, 50, 'Electronics'),
('Wireless Mouse', 'Ergonomic wireless mouse with long battery life', 29.99, 200, 'Electronics'),
('Office Chair', 'Comfortable ergonomic office chair with lumbar support', 249.99, 30, 'Furniture'),
('Desk Lamp', 'LED desk lamp with adjustable brightness', 45.99, 100, 'Furniture'),
('Notebook Set', 'Pack of 5 premium notebooks for office use', 19.99, 150, 'Stationery'),
('USB-C Hub', '7-in-1 USB-C hub with HDMI and card reader', 59.99, 80, 'Electronics'),
('Coffee Maker', 'Automatic coffee maker with programmable timer', 89.99, 40, 'Appliances'),
('Backpack', 'Water-resistant laptop backpack with multiple compartments', 49.99, 75, 'Accessories');
