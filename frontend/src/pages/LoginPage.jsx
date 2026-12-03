import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import FloralDecoration from '../components/FloralDecoration';
import './LoginPage.css';

const INITIAL_LOGIN = {
  organization: '',
  email: '',
  password: '',
};

const INITIAL_REGISTER = {
  organizationName: '',
  organizationEmail: '',
  organizationPhone: '',
  organizationAddress: '',
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function LoginPage({ onBack }) {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState(INITIAL_LOGIN);
  const [registerForm, setRegisterForm] = useState(INITIAL_REGISTER);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoBack = () => {
    if (typeof onBack === 'function') {
      onBack();
      return;
    }
    window.location.hash = 'inicio';
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
  };

const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const organization = loginForm.organization.trim();
    const email = loginForm.email.trim();
    const password = loginForm.password;

    if (!organization || !email || !password) {
      setError('Completa la organización, el correo electrónico y la contraseña.');
      return;
    }

    const isEmailOrg = organization.includes('@');

    setSubmitting(true);
    try {
      await login({
        organization,
        organizationId: isEmailOrg ? undefined : organization,
        organization_id: isEmailOrg ? undefined : organization,
        orgId: isEmailOrg ? undefined : organization,
        organizationEmail: isEmailOrg ? organization : undefined,
        organization_email: isEmailOrg ? organization : undefined,
        email,
        password,
      });
    } catch (err) {
      setError(err.message || 'No fue posible iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const organizationName = registerForm.organizationName.trim();
    const organizationEmail = registerForm.organizationEmail.trim();
    const organizationPhone = registerForm.organizationPhone.trim();
    const organizationAddress = registerForm.organizationAddress.trim();
    const name = registerForm.name.trim();
    const email = registerForm.email.trim();
    const password = registerForm.password;

    if (!organizationName || !organizationEmail || !name || !email || !password) {
      setError('Completa los datos de la organización y del administrador.');
      return;
    }

    if (password.length < 10) {
      setError('La contraseña debe tener al menos 10 caracteres.');
      return;
    }

    if (password !== registerForm.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.registerOrganization({
        organizationName,
        organizationEmail,
        organizationPhone: organizationPhone || undefined,
        organizationAddress: organizationAddress || undefined,
        name,
        email,
        password,
      });

      setLoginForm({
        organization: response.organization.organization_id,
        email,
        password: '',
      });
      setRegisterForm(INITIAL_REGISTER);
      setMode('login');
      setNotice(`Organización creada. Tu ID es ${response.organization.organization_id}. Guárdalo e inicia sesión.`);
    } catch (err) {
      setError(err.message || 'No fue posible registrar la organización.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sp-login-page">
      <div className="sp-login-top">
        <button
          type="button"
          className="sp-login-back-button"
          onClick={handleGoBack}
          aria-label="Volver al inicio"
          title="Volver al inicio"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M19 12H5M12 19L5 12L12 5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="sp-login-card">
        <FloralDecoration compact />
        <div className="sp-login-brand">
          <img
            src="/logo.jpeg"
            alt="SafePaws"
            className="sp-login-logo"
          />
          <h1 className="sp-login-title">
            {mode === 'login' ? 'Iniciar sesión' : 'Registrar organización'}
          </h1>
          <p className="sp-login-subtitle">
            {mode === 'login'
              ? '¡Bienvenid@ de nuevo! Ingresa los datos de tu organización para entrar al santuario.'
              : 'Crea tu organización y tu cuenta principal para gestionar el refugio.'}
          </p>
        </div>

        {error && (
          <div className="sp-login-error" role="alert">
            {error}
          </div>
        )}

        {notice && (
          <div className="sp-login-notice" role="status">
            {notice}
          </div>
        )}

        {mode === 'login' ? (
          <form className="sp-login-form" onSubmit={handleLoginSubmit} noValidate>
            <div className="sp-login-field">
              <label htmlFor="sp-login-org">ID o correo de organización</label>
              <input
                id="sp-login-org"
                name="organization"
                type="text"
                autoComplete="organization"
                placeholder="ID o correo del refugio"
                value={loginForm.organization}
                onChange={handleLoginChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-login-email">Correo electrónico</label>
              <input
                id="sp-login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@organizacion.org"
                value={loginForm.email}
                onChange={handleLoginChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-login-password">Contraseña</label>
              <input
                id="sp-login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginForm.password}
                onChange={handleLoginChange}
                disabled={submitting}
              />
            </div>

            <button
              type="submit"
              className="sp-login-submit"
              disabled={submitting}
            >
              {submitting ? 'Entrando...' : 'Entrar a SafePaws'}
            </button>
          </form>
        ) : (
          <form className="sp-login-form" onSubmit={handleRegisterSubmit} noValidate>
            <div className="sp-login-field">
              <label htmlFor="sp-reg-org-name">Nombre de la organización</label>
              <input
                id="sp-reg-org-name"
                name="organizationName"
                type="text"
                placeholder="Ej. Refugio Patitas Felices"
                value={registerForm.organizationName}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-org-email">Correo de la organización</label>
              <input
                id="sp-reg-org-email"
                name="organizationEmail"
                type="email"
                placeholder="contacto@refugio.org"
                value={registerForm.organizationEmail}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-org-phone">Teléfono</label>
              <input
                id="sp-reg-org-phone"
                name="organizationPhone"
                type="tel"
                placeholder="555 123 4567"
                value={registerForm.organizationPhone}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-org-address">Dirección</label>
              <input
                id="sp-reg-org-address"
                name="organizationAddress"
                type="text"
                placeholder="Calle, colonia, ciudad"
                value={registerForm.organizationAddress}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-name">Tu nombre</label>
              <input
                id="sp-reg-name"
                name="name"
                type="text"
                placeholder="Nombre del administrador"
                value={registerForm.name}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-email">Tu correo electrónico</label>
              <input
                id="sp-reg-email"
                name="email"
                type="email"
                placeholder="admin@refugio.org"
                value={registerForm.email}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-password">Contraseña</label>
              <input
                id="sp-reg-password"
                name="password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={registerForm.password}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <div className="sp-login-field">
              <label htmlFor="sp-reg-confirm">Confirmar contraseña</label>
              <input
                id="sp-reg-confirm"
                name="confirmPassword"
                type="password"
                placeholder="Repite tu contraseña"
                value={registerForm.confirmPassword}
                onChange={handleRegisterChange}
                disabled={submitting}
              />
            </div>

            <button
              type="submit"
              className="sp-login-submit"
              disabled={submitting}
            >
              {submitting ? 'Registrando...' : 'Crear organización y cuenta'}
            </button>
          </form>
        )}

        <div className="sp-login-switch">
          {mode === 'login' ? (
            <button
              type="button"
              className="sp-login-link-btn"
              onClick={() => switchMode('register')}
              disabled={submitting}
            >
              Crear una cuenta
            </button>
          ) : (
            <button
              type="button"
              className="sp-login-link-btn"
              onClick={() => switchMode('login')}
              disabled={submitting}
            >
              Ya tengo cuenta, iniciar sesión
            </button>
          )}
        </div>
      </div>
    </div>
  );
}