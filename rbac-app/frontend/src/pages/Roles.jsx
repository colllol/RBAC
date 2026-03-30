import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { rolesAPI, permissionsAPI } from '../services/api';

const Roles = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [alert, setAlert] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissionIds: []
  });

  useEffect(() => {
    loadRoles();
    loadPermissions();
  }, []);

  const loadRoles = async () => {
    try {
      const response = await rolesAPI.getAll();
      setRoles(response.data.roles || []);
    } catch (error) {
      showAlert('Error loading roles: ' + (error.response?.data?.error || error.message), 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async () => {
    try {
      const response = await permissionsAPI.getAll();
      setPermissions(response.data.permissions || []);
    } catch (error) {
      console.error('Error loading permissions:', error);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const openModal = (role = null) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description || '',
        permissionIds: role.permissions ? role.permissions.map(p => p.id) : []
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: '',
        description: '',
        permissionIds: []
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRole(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePermissionChange = (permissionId) => {
    const permissionIdNum = parseInt(permissionId, 10);
    setFormData(prev => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(permissionIdNum)
        ? prev.permissionIds.filter(id => id !== permissionIdNum)
        : [...prev.permissionIds, permissionIdNum]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const roleData = {
        name: formData.name,
        description: formData.description
      };

      if (editingRole) {
        await rolesAPI.update(editingRole.id, roleData);
        if (formData.permissionIds.length > 0) {
          await rolesAPI.assignPermissions(editingRole.id, formData.permissionIds);
        }
        showAlert('Role updated successfully', 'success');
      } else {
        const result = await rolesAPI.create(roleData);
        if (formData.permissionIds.length > 0) {
          await rolesAPI.assignPermissions(result.data.roleId, formData.permissionIds);
        }
        showAlert('Role created successfully', 'success');
      }

      closeModal();
      loadRoles();
    } catch (error) {
      showAlert('Error saving role: ' + (error.response?.data?.error || error.message), 'danger');
    }
  };

  const handleDelete = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;

    try {
      await rolesAPI.delete(roleId);
      showAlert('Role deleted successfully', 'success');
      loadRoles();
    } catch (error) {
      showAlert('Error deleting role: ' + (error.response?.data?.error || error.message), 'danger');
    }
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
            <i className="bi bi-person-badge"></i>
            Role Management
          </h3>
        </div>
        {hasPermission('CREATE_ROLE') && (
          <button className="btn-add" onClick={() => openModal()}>
            <i className="bi bi-plus-lg"></i>
            Add Role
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
                  <th>Permissions</th>
                  <th>Users</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No roles found
                    </td>
                  </tr>
                ) : (
                  roles.map((role) => (
                    <tr key={role.id}>
                      <td>{role.id}</td>
                      <td>{role.name}</td>
                      <td>{role.description || '-'}</td>
                      <td>
                        {role.permissions && role.permissions.length > 0 ? (
                          <div className="permission-tags">
                            {role.permissions.slice(0, 3).map((perm) => (
                              <span key={perm.id} className="badge badge-info me-1">
                                {perm.name}
                              </span>
                            ))}
                            {role.permissions.length > 3 && (
                              <span className="badge badge-secondary">
                                +{role.permissions.length - 3} more
                              </span>
                            )}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{role.user_count || 0}</td>
                      <td>
                        <div className="action-buttons">
                          {hasPermission('EDIT_ROLE') && (
                            <button
                              className="btn-edit btn-sm"
                              onClick={() => openModal(role)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                          )}
                          {hasPermission('DELETE_ROLE') && (
                            <button
                              className="btn-delete btn-sm"
                              onClick={() => handleDelete(role.id)}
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
                <i className="bi bi-person-badge me-2"></i>
                {editingRole ? 'Edit Role' : 'Add Role'}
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
                    placeholder="Enter role name"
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
                    placeholder="Enter role description"
                  ></textarea>
                </div>
                <div className="mb-3">
                  <label className="form-label">Permissions</label>
                  <div className="permissions-grid">
                    {permissions.map((perm) => (
                      <div key={perm.id} className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`permission-${perm.id}`}
                          checked={formData.permissionIds.includes(perm.id)}
                          onChange={() => handlePermissionChange(perm.id)}
                        />
                        <label className="form-check-label" htmlFor={`permission-${perm.id}`}>
                          {perm.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  <i className="bi bi-x-lg me-2"></i>Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-check-lg me-2"></i>{editingRole ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Roles;
