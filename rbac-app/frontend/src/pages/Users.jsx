import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI, rolesAPI } from '../services/api';

const Users = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [alert, setAlert] = useState(null);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    roleIds: []
  });

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      setUsers(response.data.users || []);
    } catch (error) {
      showAlert('Error loading users: ' + (error.response?.data?.error || error.message), 'danger');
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

  const openModal = async (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        password: '',
        email: user.email || '',
        roleIds: []
      });

      // Fetch user details to get role IDs
      try {
        const response = await usersAPI.getById(user.id);
        const userRoles = response.data.user.roles || [];
        setFormData(prev => ({
          ...prev,
          roleIds: userRoles.map(r => r.id)
        }));
      } catch (error) {
        console.error('Error loading user details:', error);
      }
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        password: '',
        email: '',
        roleIds: []
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (roleId) => {
    const roleIdNum = parseInt(roleId, 10);
    setFormData(prev => ({
      ...prev,
      roleIds: prev.roleIds.includes(roleIdNum)
        ? prev.roleIds.filter(id => id !== roleIdNum)
        : [...prev.roleIds, roleIdNum]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const userData = {
        username: formData.username,
        email: formData.email
      };

      if (formData.password || !editingUser) {
        userData.password = formData.password;
      }

      if (editingUser) {
        await usersAPI.update(editingUser.id, userData);
        await usersAPI.assignRoles(editingUser.id, formData.roleIds);
        showAlert('User updated successfully', 'success');
      } else {
        const result = await usersAPI.create(userData);
        if (formData.roleIds.length > 0) {
          await usersAPI.assignRoles(result.data.userId, formData.roleIds);
        }
        showAlert('User created successfully', 'success');
      }

      closeModal();
      loadUsers();
    } catch (error) {
      showAlert('Error saving user: ' + (error.response?.data?.error || error.message), 'danger');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await usersAPI.delete(userId);
      showAlert('User deleted successfully', 'success');
      loadUsers();
    } catch (error) {
      showAlert('Error deleting user: ' + (error.response?.data?.error || error.message), 'danger');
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
            <i className="bi bi-people"></i>
            User Management
          </h3>
        </div>
        {hasPermission('CREATE_USER') && (
          <button className="btn-add" onClick={() => openModal()}>
            <i className="bi bi-plus-lg"></i>
            Add User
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
                  <th>Username</th>
                  <th>Email</th>
                  <th>Roles</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email || '-'}</td>
                      <td>
                        {user.roles && user.roles.length > 0 ? (
                          user.roles.map((role, index) => (
                            <span key={index} className="badge badge-primary me-1">
                              {role}
                            </span>
                          ))
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{new Date(user.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="action-buttons">
                          {hasPermission('EDIT_USER') && (
                            <button
                              className="btn-edit btn-sm"
                              onClick={() => openModal(user)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                          )}
                          {hasPermission('DELETE_USER') && (
                            <button
                              className="btn-delete btn-sm"
                              onClick={() => handleDelete(user.id)}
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
                <i className="bi bi-people me-2"></i>
                {editingUser ? 'Edit User' : 'Add User'}
              </h5>
              <button type="button" className="btn-close" onClick={closeModal}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Username *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter username"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password {editingUser ? '(leave blank to keep current)' : '*'}</label>
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!editingUser}
                    placeholder={editingUser ? 'Leave blank to keep current password' : 'Enter password'}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Roles</label>
                  <div className="permissions-grid">
                    {roles.map((role) => (
                      <div key={role.id} className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`role-${role.id}`}
                          checked={formData.roleIds.includes(role.id)}
                          onChange={() => handleRoleChange(role.id)}
                        />
                        <label className="form-check-label" htmlFor={`role-${role.id}`}>
                          {role.name}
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
                  <i className="bi bi-check-lg me-2"></i>{editingUser ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Users;
