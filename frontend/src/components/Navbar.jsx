import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, role, logout } = useAuth();
  const displayName = user?.name || user?.email || 'Equipo SafePaws';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-logo-wrap">
            <img
              src="/logo.jpeg"
              alt="SafePaws"
              className="brand-logo-img"
            />
          </div>
          <div>
            <span>SafePaws</span>
            <span className="brand-sub">Santuario &amp; Adopción</span>
          </div>
        </div>

        <nav className="nav-pills" aria-label="Navegación principal">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'animals' ? 'active' : ''}`}
            onClick={() => setActiveTab('animals')}
          >
            Peluditos
          </button>

          <button
            type="button"
            className={`nav-btn ${activeTab === 'adoptions' ? 'active' : ''}`}
            onClick={() => setActiveTab('adoptions')}
          >
            Adopciones
          </button>

          {role === 'ADMIN' && (
            <button
              type="button"
              className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Equipo
            </button>
          )}
        </nav>

        <div className="user-box">
          <div className="user-chip">
            <span className="user-avatar" aria-hidden="true">{initial}</span>
            <div className="user-meta">
              <div style={{ fontWeight: 700 }}>{displayName}</div>
              <span className="user-role">{role || 'USUARIO'}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={logout}
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}