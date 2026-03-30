const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, checkPermission } = require('../middleware/authMiddleware');

// All routes are protected
router.use(verifyToken);

// GET /api/products - Get all products (requires VIEW_PRODUCTS permission)
router.get('/', checkPermission('VIEW_PRODUCTS'), productController.getAllProducts);

// GET /api/products/:id - Get product by ID (requires VIEW_PRODUCTS permission)
router.get('/:id', checkPermission('VIEW_PRODUCTS'), productController.getProductById);

// POST /api/products - Create new product (requires CREATE_PRODUCT permission)
router.post('/', checkPermission('CREATE_PRODUCT'), productController.createProduct);

// PUT /api/products/:id - Update product (requires EDIT_PRODUCT permission)
router.put('/:id', checkPermission('EDIT_PRODUCT'), productController.updateProduct);

// DELETE /api/products/:id - Delete product (requires DELETE_PRODUCT permission)
router.delete('/:id', checkPermission('DELETE_PRODUCT'), productController.deleteProduct);

module.exports = router;
