import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI, rolesAPI, permissionsAPI } from '../services/api';

const Dashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [stats, setStats] = useState({ users: 0, roles: 0, permissions: 0 });
  const [loading, setLoading] = useState(true);
  
  const { user, roles, permissions, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const [usersRes, rolesRes, permissionsRes] = await Promise.all([
        hasPermission('VIEW_USERS') ? usersAPI.getAll() : Promise.resolve(null),
        hasPermission('VIEW_ROLES') ? rolesAPI.getAll() : Promise.resolve(null),
        hasPermission('VIEW_PERMISSIONS') ? permissionsAPI.getAll() : Promise.resolve(null)
      ]);

      setStats({
        users: usersRes?.data?.users?.length || 0,
        roles: rolesRes?.data?.roles?.length || 0,
        permissions: permissionsRes?.data?.permissions?.length || 0
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2', permission: null },
    { path: '/users', label: 'Users', icon: 'bi-people', permission: 'VIEW_USERS' },
    { path: '/roles', label: 'Roles', icon: 'bi-person-badge', permission: 'VIEW_ROLES' },
    { path: '/permissions', label: 'Permissions', icon: 'bi-key', permission: 'VIEW_PERMISSIONS' },
    { path: '/products', label: 'Products', icon: 'bi-box-seam', permission: 'VIEW_PRODUCTS' }
  ].filter(item => !item.permission || hasPermission(item.permission));

  const isActive = (path) => location.pathname === path;

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <i className="bi bi-shield-check"></i>
          {!sidebarCollapsed && <h4>RBAC System</h4>}
        </div>
        
        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.path}
              className={`sidebar-menu-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="sidebar-menu-item"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
        {/* Top Navbar */}
        <nav className="top-navbar">
          <div className="navbar-left">
            <button 
              className="toggle-sidebar-btn" 
              onClick={toggleSidebar}
            >
              <i className="bi bi-list"></i>
            </button>
          </div>
          
          <div className="navbar-right">
            <div className="user-info">
              <div className="user-avatar">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="user-details">
                <div className="username">{user?.username}</div>
                <div className="role">{roles?.join(', ') || 'No roles'}</div>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </nav>

        {/* Page Content */}
        <div className="content-area">
          <Outlet context={{ stats, loading, refreshStats: loadDashboardStats }} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
