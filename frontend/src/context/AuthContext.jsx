import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useState,
} from 'react';
import { api, setApiToken, setOnUnauthorized } from '../services/api';

const STORAGE_KEY = 'safepaws_session_v1';
const AuthContext = createContext(null);

function extractToken(loginResponse) {
  return (
    loginResponse?.token ||
    loginResponse?.accessToken ||
    loginResponse?.data?.token ||
    null
  );
}

function extractUser(loginResponse) {
  return (
    loginResponse?.user ||
    loginResponse?.data?.user ||
    loginResponse?.usuario ||
    null
  );
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { token: null, user: null };

      const parsed = JSON.parse(raw);
      return {
        token: parsed?.token || null,
        user: parsed?.user || null,
      };
    } catch {
      return { token: null, user: null };
    }
  });

  const logout = useCallback(() => {
    setApiToken(null);
    localStorage.removeItem(STORAGE_KEY);
    setSession({ token: null, user: null });
  }, []);

  useLayoutEffect(() => {
    setApiToken(session.token);
  }, [session.token]);

  useLayoutEffect(() => {
    setOnUnauthorized(logout);
    return () => setOnUnauthorized(null);
  }, [logout]);

  const login = async ({ organization_id, organization_email, email, password }) => {
    const response = await api.login({
      organization_id,
      organization_email,
      email,
      password,
    });

    const token = extractToken(response);
    const user = extractUser(response);

    if (!token) {
      throw new Error('La API no devolvió un token de sesión.');
    }

    const nextSession = { token, user };
    setApiToken(token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  };

  const role = String(session.user?.role || '').toUpperCase();

  return (
    <AuthContext.Provider
      value={{
        token: session.token,
        user: session.user,
        role,
        isAuthenticated: Boolean(session.token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }

  return context;
}