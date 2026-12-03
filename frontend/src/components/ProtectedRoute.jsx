import { useAuth } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.map((r) => String(r).toUpperCase());
    if (!normalizedAllowed.includes(role)) {
      return (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Acceso restringido</h2>
          <p className="page-subtitle">
            Tu rol actual ({role || 'desconocido'}) no tiene permiso para ver esta sección.
          </p>
        </div>
      );
    }
  }

  return children;
}