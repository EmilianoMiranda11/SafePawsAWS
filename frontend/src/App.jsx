import { useEffect, useState, useSyncExternalStore } from 'react';
import Navbar from './components/Navbar';
import { useAuth } from './context/AuthContext';
import AdoptionsPage from './pages/AdoptionsPage';
import AnimalsPage from './pages/AnimalsPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import OrganizationAnimalsPage from './pages/OrganizationAnimalsPage';
import OrganizationsPage from './pages/OrganizationsPage';
import UsersPage from './pages/UsersPage';

function subscribeToHash(callback) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function getHashSnapshot() {
  return window.location.hash || '#inicio';
}

function parseRoute(hash) {
  const raw = hash.replace(/^#/, '');
  if (!raw || raw === 'inicio') return { name: 'home', orgId: null };
  if (raw === 'acceso') return { name: 'access', orgId: null };
  if (raw === 'organizaciones') return { name: 'organizations', orgId: null };
  if (raw.startsWith('organizacion/')) {
    const id = decodeURIComponent(raw.slice('organizacion/'.length).split('#')[0] || '');
    return { name: 'organization-detail', orgId: id };
  }
  return { name: 'home', orgId: null };
}

function Sanctuary() {
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState('adoptions');
  const visibleTab =
    activeTab === 'users' && role !== 'ADMIN' ? 'adoptions' : activeTab;

  return (
    <div className="app-shell">
      <Navbar activeTab={visibleTab} setActiveTab={setActiveTab} />

      <main className="main-content">
        {visibleTab === 'animals' && <AnimalsPage />}
        {visibleTab === 'adoptions' && <AdoptionsPage />}
        {visibleTab === 'users' && <UsersPage />}
      </main>
    </div>
  );
}

export default function App() {
  const { isAuthenticated } = useAuth();
  const hash = useSyncExternalStore(subscribeToHash, getHashSnapshot);
  const route = parseRoute(hash);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name, route.orgId]);

  const goHome = () => {
    window.location.hash = 'inicio';
  };

  const goToLogin = () => {
    window.location.hash = 'acceso';
  };

  const goToOrganizations = () => {
    window.location.hash = 'organizaciones';
  };

  const goToOrganizationDetail = (orgId) => {
    window.location.hash = `organizacion/${encodeURIComponent(orgId)}`;
  };

  if (route.name === 'organizations') {
    return (
      <OrganizationsPage
        onBackHome={goHome}
        onSelectOrganization={goToOrganizationDetail}
        onGoToLogin={goToLogin}
      />
    );
  }

  if (route.name === 'organization-detail') {
    return (
      <OrganizationAnimalsPage
        organizationId={route.orgId}
        onBackOrganizations={goToOrganizations}
        onBackHome={goHome}
        onGoToLogin={goToLogin}
      />
    );
  }

  if (route.name === 'access') {
    if (!isAuthenticated) {
      return <LoginPage onBack={goHome} />;
    }
    return <Sanctuary />;
  }

  return (
    <HomePage
      onGoToLogin={goToLogin}
      onGoToOrganizations={goToOrganizations}
    />
  );
}