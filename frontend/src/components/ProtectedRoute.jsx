import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { roleHomePath } from '../services/auth'

function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={roleHomePath(role)} replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
