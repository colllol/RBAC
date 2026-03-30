const db = require('../config/database');

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT * FROM products
      ORDER BY id
    `);

    res.json({ products });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({ error: 'Error fetching products.' });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const productId = req.params.id;

    const [products] = await db.query(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    res.json({ product: products[0] });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ error: 'Error fetching product.' });
  }
};

// Create new product
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required.' });
    }

    // Insert product
    const [result] = await db.query(
      'INSERT INTO products (name, description, price, stock, category) VALUES (?, ?, ?, ?, ?)',
      [name, description || null, price, stock || 0, category || null]
    );

    res.status(201).json({
      message: 'Product created successfully.',
      productId: result.insertId,
      name: name
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Error creating product.' });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const { name, description, price, stock, category } = req.body;

    // Check if product exists
    const [products] = await db.query('SELECT id FROM products WHERE id = ?', [productId]);

    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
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

    if (price !== undefined) {
      updates.push('price = ?');
      values.push(price);
    }

    if (stock !== undefined) {
      updates.push('stock = ?');
      values.push(stock);
    }

    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(productId);

    await db.query(
      `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: 'Product updated successfully.' });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Error updating product.' });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    // Check if product exists
    const [products] = await db.query('SELECT id FROM products WHERE id = ?', [productId]);

    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    // Delete product
    await db.query('DELETE FROM products WHERE id = ?', [productId]);

    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Error deleting product.' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
