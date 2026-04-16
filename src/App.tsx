import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './components/Login'
import AdminDashboard from './components/admin/AdminDashboard'
import { useEffect } from 'react'

// 受保护的路由组件
const ProtectedRoute = ({ children, requiredRole }: {
  children: React.ReactNode
  requiredRole?: 'admin' | 'customer'
}) => {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" />
  }

  return children
}

// 主应用组件
const AppContent = () => {
  const { user, logout } = useAuth()
  const isNonAdminUser = !!user && user.role !== 'admin'

  useEffect(() => {
    if (isNonAdminUser) logout()
  }, [isNonAdminUser, logout])

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={user && user.role === 'admin' ? (
            <AdminDashboard user={user as { id: string; role: 'admin'; name: string }} setUser={logout} />
          ) : (
            <Navigate to="/login" />
          )}
        />
        <Route path="/login" element={<Login setUser={() => {}} />} />
        
        {/* 管理员路由 */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard user={user! as { id: string; role: 'admin'; name: string }} setUser={logout} />
            </ProtectedRoute>
          }
        />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  )
}

// 应用入口
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
