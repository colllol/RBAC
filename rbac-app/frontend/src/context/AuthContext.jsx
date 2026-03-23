import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      const data = JSON.parse(userData);
      setUser(data.user);
      setRoles(data.roles || []);
      setPermissions(data.permissions || []);
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await authAPI.login({ username, password });
      const { token, user, roles, permissions } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ user, roles, permissions }));
      
      setUser(user);
      setRoles(roles);
      setPermissions(permissions);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.error || 'Login failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setRoles([]);
    setPermissions([]);
  };

  const hasPermission = (permission) => {
    return permissions.includes(permission) || roles.includes('Admin');
  };

  const hasRole = (role) => {
    return roles.includes(role);
  };

  const updateUser = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify({ 
      user: newUserData, 
      roles, 
      permissions 
    }));
  };

  const value = {
    user,
    roles,
    permissions,
    loading,
    login,
    logout,
    hasPermission,
    hasRole,
    updateUser,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
