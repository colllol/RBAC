import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productsAPI } from '../services/api';

const Products = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [alert, setAlert] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await productsAPI.getAll();
      setProducts(response.data.products || []);
    } catch (error) {
      showAlert('Error loading products: ' + (error.response?.data?.error || error.message), 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price.toString(),
        stock: product.stock.toString(),
        category: product.category || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock, 10) || 0,
        category: formData.category
      };

      if (editingProduct) {
        await productsAPI.update(editingProduct.id, productData);
        showAlert('Product updated successfully', 'success');
      } else {
        await productsAPI.create(productData);
        showAlert('Product created successfully', 'success');
      }

      closeModal();
      loadProducts();
    } catch (error) {
      showAlert('Error saving product: ' + (error.response?.data?.error || error.message), 'danger');
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await productsAPI.delete(productId);
      showAlert('Product deleted successfully', 'success');
      loadProducts();
    } catch (error) {
      showAlert('Error deleting product: ' + (error.response?.data?.error || error.message), 'danger');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <button className="btn-back" onClick={() => navigate('/dashboard')}>
            <i className="bi bi-arrow-left"></i>
            Back
          </button>
          <h3>
            <i className="bi bi-box-seam"></i>
            Product Management
          </h3>
        </div>
        {hasPermission('CREATE_PRODUCT') && (
          <button className="btn-add" onClick={() => openModal()}>
            <i className="bi bi-plus-lg"></i>
            Add Product
          </button>
        )}
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`} role="alert">
          <i className={`bi bi-${alert.type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2`}></i>
          {alert.message}
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No products found
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>
                        <strong>{product.name}</strong>
                        {product.description && (
                          <div className="text-muted small">{product.description.substring(0, 50)}{product.description.length > 50 ? '...' : ''}</div>
                        )}
                      </td>
                      <td>
                        {product.category ? (
                          <span className="badge badge-primary">{product.category}</span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>
                        <span className={product.stock > 10 ? 'text-success' : product.stock > 0 ? 'text-warning' : 'text-danger'}>
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          {hasPermission('EDIT_PRODUCT') && (
                            <button
                              className="btn-edit btn-sm"
                              onClick={() => openModal(product)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                          )}
                          {hasPermission('DELETE_PRODUCT') && (
                            <button
                              className="btn-delete btn-sm"
                              onClick={() => handleDelete(product.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Centered Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h5>
                <i className="bi bi-box-seam me-2"></i>
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h5>
              <button type="button" className="btn-close" onClick={closeModal}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter product name"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Enter product description"
                  />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      placeholder="0.00"
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Stock</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-control"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    list="categories"
                    placeholder="Select or enter category"
                  />
                  <datalist id="categories">
                    <option value="Electronics" />
                    <option value="Furniture" />
                    <option value="Stationery" />
                    <option value="Appliances" />
                    <option value="Accessories" />
                  </datalist>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  <i className="bi bi-x-lg me-2"></i>Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i>{editingProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Products;
