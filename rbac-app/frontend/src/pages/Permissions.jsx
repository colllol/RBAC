import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { permissionsAPI, rolesAPI } from '../services/api';

const Permissions = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPermission, setEditingPermission] = useState(null);
  const [alert, setAlert] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    loadPermissions();
    loadRoles();
  }, []);

  const loadPermissions = async () => {
    try {
      const response = await permissionsAPI.getAll();
      setPermissions(response.data.permissions || []);
    } catch (error) {
      showAlert('Error loading permissions: ' + (error.response?.data?.error || error.message), 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await rolesAPI.getAll();
      setRoles(response.data.roles || []);
    } catch (error) {
      console.error('Error loading roles:', error);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const openModal = (permission = null) => {
    if (permission) {
      setEditingPermission(permission);
      setFormData({
        name: permission.name,
        description: permission.description || ''
      });
    } else {
      setEditingPermission(null);
      setFormData({
        name: '',
        description: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPermission(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const permissionData = {
        name: formData.name,
        description: formData.description
      };

      if (editingPermission) {
        await permissionsAPI.update(editingPermission.id, permissionData);
        showAlert('Permission updated successfully', 'success');
      } else {
        await permissionsAPI.create(permissionData);
        showAlert('Permission created successfully', 'success');
      }

      closeModal();
      loadPermissions();
    } catch (error) {
      showAlert('Error saving permission: ' + (error.response?.data?.error || error.message), 'danger');
    }
  };

  const handleDelete = async (permissionId) => {
    if (!window.confirm('Are you sure you want to delete this permission?')) return;

    try {
      await permissionsAPI.delete(permissionId);
      showAlert('Permission deleted successfully', 'success');
      loadPermissions();
    } catch (error) {
      showAlert('Error deleting permission: ' + (error.response?.data?.error || error.message), 'danger');
    }
  };

  const getPermissionColor = (permission) => {
    if (permission.name.startsWith('VIEW')) return 'badge-info';
    if (permission.name.startsWith('CREATE')) return 'badge-success';
    if (permission.name.startsWith('EDIT')) return 'badge-warning';
    if (permission.name.startsWith('DELETE')) return 'badge-danger';
    return 'badge-secondary';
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
            <i className="bi bi-key"></i>
            Permission Management
          </h3>
        </div>
        {hasPermission('CREATE_PERMISSION') && (
          <button className="btn-add" onClick={() => openModal()}>
            <i className="bi bi-plus-lg"></i>
            Add Permission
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
                  <th>Description</th>
                  <th>Assigned To Roles</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {permissions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No permissions found
                    </td>
                  </tr>
                ) : (
                  permissions.map((perm) => (
                    <tr key={perm.id}>
                      <td>{perm.id}</td>
                      <td>
                        <span className={`badge ${getPermissionColor(perm)}`}>
                          {perm.name}
                        </span>
                      </td>
                      <td>{perm.description || '-'}</td>
                      <td>{perm.role_count || 0}</td>
                      <td>
                        <div className="action-buttons">
                          {hasPermission('EDIT_PERMISSION') && (
                            <button
                              className="btn-edit btn-sm"
                              onClick={() => openModal(perm)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                          )}
                          {hasPermission('DELETE_PERMISSION') && (
                            <button
                              className="btn-delete btn-sm"
                              onClick={() => handleDelete(perm.id)}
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
                <i className="bi bi-key me-2"></i>
                {editingPermission ? 'Edit Permission' : 'Add Permission'}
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
                    placeholder="e.g., VIEW_USERS, CREATE_USER"
                  />
                  <small className="text-muted">Use uppercase with underscores (e.g., VIEW_USERS)</small>
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Enter permission description"
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  <i className="bi bi-x-lg me-2"></i>Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i>{editingPermission ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Permissions;
