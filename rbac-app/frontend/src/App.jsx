import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DashboardHome from './pages/DashboardHome'
import Users from './pages/Users'
import Roles from './pages/Roles'
import Permissions from './pages/Permissions'
import Products from './pages/Products'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardHome />} />
          </Route>
          <Route path="/users" element={
            <ProtectedRoute permission="VIEW_USERS">
              <Users />
            </ProtectedRoute>
          } />
          <Route path="/roles" element={
            <ProtectedRoute permission="VIEW_ROLES">
              <Roles />
            </ProtectedRoute>
          } />
          <Route path="/permissions" element={
            <ProtectedRoute permission="VIEW_PERMISSIONS">
              <Permissions />
            </ProtectedRoute>
          } />
          <Route path="/products" element={
            <ProtectedRoute permission="VIEW_PRODUCTS">
              <Products />
            </ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
