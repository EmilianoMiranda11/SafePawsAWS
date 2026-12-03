import { useCallback, useEffect, useState } from 'react';
import FloralDecoration from '../components/FloralDecoration';
import { api } from '../services/api';
import './UsersPage.css';

const INITIAL_NEW_USER = {
  full_name: '',
  email: '',
  password: '',
  role: 'CAPTURISTA',
};

function normalizeUser(user) {
  if (!user || typeof user !== 'object') return user;
  return {
    ...user,
    id: user.id ?? user.user_id,
    name: user.name ?? user.full_name,
  };
}

function normalizeUsers(data) {
  const users = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.users)
        ? data.users
        : [];
  return users.map(normalizeUser);
}

function resolveUserStatus(user) {
  if (user?.status) return String(user.status).toUpperCase();
  if (typeof user?.is_active === 'boolean') {
    return user.is_active ? 'ACTIVE' : 'INACTIVE';
  }
  return 'ACTIVE';
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState(INITIAL_NEW_USER);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.listUsers();
      setUsers(normalizeUsers(data));
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleConsult = async (id) => {
    setLoadingDetail(true);
    setSelectedUser({ id });
    setError('');
    try {
      const data = await api.getUser(id);
      setSelectedUser(
        normalizeUser(data?.data || data?.user || data || null)
      );
    } catch (err) {
      setSelectedUser(null);
      setError(err.message || 'No se pudo consultar el usuario.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdateUser = async (id, patch) => {
    setError('');
    setNotice('');
    try {
      await api.updateUser(id, patch);
      setNotice('Permisos o estado de usuario actualizados.');
      await loadUsers();
      if (selectedUser?.id === id) {
        setSelectedUser((prev) => (prev ? { ...prev, ...patch } : null));
      }
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el usuario.');
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setCreating(true);

    try {
      await api.register({
        ...newUser,
        full_name: newUser.full_name.trim(),
        email: newUser.email.trim(),
      });
      setNewUser(INITIAL_NEW_USER);
      setNotice('Capturista dado de alta correctamente.');
      await loadUsers();
    } catch (err) {
      setError(err.message || 'No se pudo dar de alta al capturista.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <section>
      <div className="hero-banner hero-banner--floral">
        <FloralDecoration />
        <div>
          <span className="hero-kicker">🛡️ Administración</span>
          <h1 className="hero-title">Equipo y roles de la organización</h1>
          <p className="hero-subtitle">
            Gestiona qué miembros pueden capturar registros o administrar todo el
            refugio.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-glass"
            onClick={loadUsers}
            disabled={loading}
          >
            ↻ Actualizar
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <form className="users-create-card" onSubmit={handleCreateUser}>
        <div className="users-create-intro">
          <div className="users-create-topline">
            <span className="users-create-icon" aria-hidden="true">🐾</span>
            <span className="users-role-badge">CAPTURISTA</span>
          </div>
          <span className="users-section-kicker">Nuevo integrante</span>
          <h2>Dar de alta a un capturista</h2>
          <p className="users-create-description">
            Crea una cuenta para sumar a alguien al equipo de cuidado.
            Comparte la contraseña inicial directamente con esa persona.
          </p>
          <div className="users-permission-preview">
            <span className="users-permission-title">Con este acceso podrá</span>
            <span><b aria-hidden="true">✓</b> Registrar y actualizar animales</span>
            <span><b aria-hidden="true">✓</b> Registrar adopciones</span>
          </div>
        </div>

        <div className="users-create-form">
          <div className="users-create-form-heading">
            <div>
              <span className="users-section-kicker">Datos de acceso</span>
              <h3>Información del capturista</h3>
            </div>
          </div>
          <div className="users-create-fields">
          <div className="field">
            <label htmlFor="new-user-name">Nombre completo</label>
            <input
              id="new-user-name"
              name="full_name"
              autoComplete="name"
              maxLength={120}
              required
              value={newUser.full_name}
              onChange={(event) =>
                setNewUser((current) => ({
                  ...current,
                  full_name: event.target.value,
                }))
              }
            />
          </div>
          <div className="field">
            <label htmlFor="new-user-email">Correo electrónico</label>
            <input
              id="new-user-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={150}
              required
              value={newUser.email}
              onChange={(event) =>
                setNewUser((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
            />
          </div>
          <div className="field">
            <label htmlFor="new-user-password">Contraseña inicial</label>
            <input
              id="new-user-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={10}
              required
              value={newUser.password}
              onChange={(event) =>
                setNewUser((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
            />
            <span className="users-field-hint">Mínimo 10 caracteres.</span>
          </div>
          </div>
          <div className="users-create-actions">
            <span>El acceso quedará limitado a esta organización.</span>
            <button type="submit" className="btn btn-primary users-create-button" disabled={creating}>
              {creating ? 'Creando cuenta…' : 'Crear capturista'}
            </button>
          </div>
        </div>
      </form>

      <section className="users-team-section">
        <div className="users-team-heading">
          <div>
            <span className="users-section-kicker">Administración de accesos</span>
            <h2>Miembros del equipo</h2>
            <p>Consulta y actualiza los permisos de las personas de tu organización.</p>
          </div>
          {!loading && (
            <span className="users-member-count">
              {users.length} {users.length === 1 ? 'miembro' : 'miembros'}
            </span>
          )}
        </div>

      {loading ? (
        <div className="state-box">
          <span className="state-emoji">🛡️</span>
          Cargando equipo de trabajo...
        </div>
      ) : users.length === 0 ? (
        <div className="state-box users-empty-state">
          <span className="state-emoji">👥</span>
          No hay usuarios registrados en esta organización.
        </div>
      ) : (
        <div className="card table-wrap users-table-card">
          <FloralDecoration compact />
          <table>
            <thead>
              <tr>
                <th>Miembro</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const currentStatus = resolveUserStatus(user);
                return (
                  <tr key={user.id}>
                    <td>
                      <div className="users-member-cell">
                        <span className="users-member-avatar" aria-hidden="true">
                          {(user.name || 'U')
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                        <strong>{user.name || 'Sin nombre'}</strong>
                      </div>
                    </td>
                    <td>{user.email || '—'}</td>
                    <td>
                      <select
                        aria-label={`Rol de ${user.email || user.id}`}
                        value={String(user.role || 'CAPTURISTA').toUpperCase()}
                        onChange={(e) =>
                          handleUpdateUser(user.id, { role: e.target.value })
                        }
                        style={{
                          padding: '0.45rem 0.65rem',
                          borderRadius: '10px',
                          border: '1px solid var(--border)',
                          background: 'var(--surface-soft)',
                          fontWeight: 700,
                        }}
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="CAPTURISTA">CAPTURISTA</option>
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Estado de ${user.email || user.id}`}
                        value={currentStatus}
                        onChange={(e) =>
                          handleUpdateUser(user.id, { status: e.target.value })
                        }
                        style={{
                          padding: '0.45rem 0.65rem',
                          borderRadius: '10px',
                          border: '1px solid var(--border)',
                          background: 'var(--surface-soft)',
                          fontWeight: 700,
                        }}
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleConsult(user.id)}
                      >
                        Consultar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      </section>

      {selectedUser && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedUser(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header users-detail-header">
              <FloralDecoration compact />
              <div>
                <span style={{ fontSize: '0.75rem', opacity: 0.85, textTransform: 'uppercase', fontWeight: 700 }}>
                  Ficha de usuario
                </span>
                <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.4rem' }}>
                  {selectedUser.name || selectedUser.email || 'Usuario'}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => setSelectedUser(null)}
              >
                Cerrar
              </button>
            </div>

            <div className="modal-body">
              {loadingDetail ? (
                <p style={{ color: 'var(--ink-soft)' }}>Consultando usuario...</p>
              ) : (
                <div className="meta-list">
                  <div className="meta-item">
                    <span>ID</span>
                    <strong>{selectedUser.id}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Nombre</span>
                    <strong>{selectedUser.name || '—'}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Correo</span>
                    <strong>{selectedUser.email || '—'}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Rol</span>
                    <strong>{selectedUser.role || '—'}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Estado</span>
                    <strong>{resolveUserStatus(selectedUser)}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}