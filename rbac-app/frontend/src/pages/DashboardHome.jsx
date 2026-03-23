import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardHome = () => {
  const { stats, loading } = useOutletContext();
  const { user, roles, permissions } = useAuth();

  const getPermissionColor = (permission) => {
    if (permission.startsWith('VIEW')) return 'badge-info';
    if (permission.startsWith('CREATE')) return 'badge-success';
    if (permission.startsWith('EDIT')) return 'badge-warning';
    if (permission.startsWith('DELETE')) return 'badge-danger';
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
        <h3>
          <i className="bi bi-speedometer2"></i>
          Dashboard Overview
        </h3>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">
            <i className="bi bi-people-fill"></i>
          </div>
          <div className="stat-content">
            <h4>{stats.users}</h4>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">
            <i className="bi bi-person-badge-fill"></i>
          </div>
          <div className="stat-content">
            <h4>{stats.roles}</h4>
            <p>Total Roles</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon info">
            <i className="bi bi-key-fill"></i>
          </div>
          <div className="stat-content">
            <h4>{stats.permissions}</h4>
            <p>Total Permissions</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">
            <i className="bi bi-shield-check"></i>
          </div>
          <div className="stat-content">
            <h4>{permissions.length}</h4>
            <p>Your Permissions</p>
          </div>
        </div>
      </div>

      {/* User Account Card */}
      <div className="card">
        <div className="card-header">
          <i className="bi bi-person-circle me-2"></i>Your Account
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-4 mb-3">
              <p><strong>Username:</strong> {user?.username}</p>
            </div>
            <div className="col-md-4 mb-3">
              <p><strong>Roles:</strong> {roles?.join(', ') || 'None'}</p>
            </div>
            <div className="col-md-4 mb-3">
              <p><strong>Total Permissions:</strong> {permissions.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Your Permissions Card */}
      <div className="card">
        <div className="card-header">
          <i className="bi bi-key me-2"></i>Your Permissions
        </div>
        <div className="card-body">
          {permissions.length === 0 ? (
            <p className="text-muted">No permissions assigned.</p>
          ) : (
            <div className="permission-tags">
              {permissions.map((perm) => (
                <span 
                  key={perm} 
                  className={`permission-tag ${getPermissionColor(perm)}`}
                >
                  {perm}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardHome;
