
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import FloralDecoration from '../components/FloralDecoration';
import './HomePage.css';
import './OrganizationsPage.css';

function extractOrganizations(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.organizations)) return payload.organizations;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function BotanicalFooterArt() {
  return (
    <div
      aria-hidden="true"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '1.25rem',
        margin: '2.25rem auto 0.5rem',
        opacity: 0.9,
      }}
    >
      <svg width="110" height="44" viewBox="0 0 110 44" fill="none">
        <path
          d="M8 32C36 28 66 20 102 12"
          stroke="#6B8E78"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M28 28C22 16 32 8 44 12C44 22 36 28 28 28Z"
          fill="#6B8E78"
          fillOpacity="0.28"
        />
        <path
          d="M58 21C54 10 66 4 76 10C74 20 66 24 58 21Z"
          fill="#6B8E78"
          fillOpacity="0.38"
        />
        <path
          d="M46 24C52 34 64 36 72 30C66 22 56 20 46 24Z"
          fill="#6B8E78"
          fillOpacity="0.22"
        />
      </svg>

      <svg width="56" height="44" viewBox="0 0 56 44" fill="none">
        <path
          d="M28 14C25 10 19 10 16 14C13 18 13 23 17 27L28 37L39 27C43 23 43 18 40 14C37 10 31 10 28 14Z"
          fill="#D97D54"
          fillOpacity="0.72"
        />
        <circle
          cx="9"
          cy="13"
          r="3.5"
          fill="#6B8E78"
          fillOpacity="0.45"
        />
        <circle
          cx="47"
          cy="13"
          r="3.5"
          fill="#6B8E78"
          fillOpacity="0.45"
        />
      </svg>

      <svg width="110" height="44" viewBox="0 0 110 44" fill="none">
        <path
          d="M102 32C74 28 44 20 8 12"
          stroke="#6B8E78"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M82 28C88 16 78 8 66 12C66 22 74 28 82 28Z"
          fill="#6B8E78"
          fillOpacity="0.28"
        />
        <path
          d="M52 21C56 10 44 4 34 10C36 20 46 24 52 21Z"
          fill="#6B8E78"
          fillOpacity="0.38"
        />
        <path
          d="M64 24C58 34 46 36 38 30C44 22 54 20 64 24Z"
          fill="#6B8E78"
          fillOpacity="0.22"
        />
      </svg>
    </div>
  );
}

export default function OrganizationsPage({
  onBackHome,
  onSelectOrganization,
  onGoToLogin,
}) {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrgs() {
      setLoading(true);
      setError('');

      try {
        const res = await api.listOrganizations();

        if (active) {
          setOrganizations(extractOrganizations(res));
        }
      } catch (err) {
        if (active) {
          setOrganizations([]);
          setError(
            err.message ||
              'Aún no está disponible el listado público de organizaciones.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrgs();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="sp-home">

      {}

      <header className="sp-header-wrap">
        <div className="sp-header">
          <a
            href="#inicio"
            className="sp-brand"
            onClick={(e) => {
              e.preventDefault();
              onBackHome?.();
            }}
          >
            <img
              src="/logo.jpeg"
              alt="SafePaws"
              className="sp-brand-logo"
            />

            <div className="sp-brand-meta">
              <strong>SafePaws</strong>
              <span>Organizaciones aliadas</span>
            </div>
          </a>

          {onGoToLogin && (
            <button
              type="button"
              className="sp-login-pill"
              onClick={onGoToLogin}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </header>

      <main
        id="lista-organizaciones"
        className="sp-main"
      >

        {}

        <div className="sp-org-hero-wrapper">

          {}

          <button
            type="button"
            className="sp-org-back-button"
            onClick={onBackHome}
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

          <section className="sp-story-card sp-org-hero">
            <FloralDecoration />
            <div className="sp-story-content">

              <span className="sp-story-tag">
                COMUNIDAD DE RESCATE
              </span>

              <h1 className="sp-org-heading">
                Elige una organización

                <span className="sp-org-heading-accent">
                  para conocer sus peluditos
                </span>
              </h1>

              <p className="sp-story-p sp-org-description">
                Explora los refugios y asociaciones
                registradas en SafePaws y consulta los
                perritos y gatitos disponibles para
                adopción en cada uno.
              </p>

            </div>
          </section>

        </div>

        {}

        {loading ? (
          <div
            className="sp-faq-box"
            style={{
              textAlign: 'center',
              padding: '2rem',
            }}
          >
            Cargando organizaciones registradas...
          </div>
        ) : organizations.length === 0 ? (
          <div
            className="sp-faq-box"
            style={{
              textAlign: 'center',
              padding: '2.25rem',
            }}
          >
            <p
              style={{
                margin: '0 0 0.5rem',
                fontWeight: 700,
              }}
            >
              Aún no hay organizaciones para mostrar.
            </p>

            <p
              style={{
                margin: 0,
                fontSize: '0.9rem',
                color: 'rgba(38, 51, 43, 0.72)',
              }}
            >
              {error
                ? 'Cuando el backend habilite la ruta pública de organizaciones, aparecerán aquí automáticamente al registrarse.'
                : 'Cuando se registre una organización en SafePaws, aparecerá aquí automáticamente.'}
            </p>
          </div>
        ) : (
          <section
            aria-label="Listado de organizaciones"
            className="sp-org-grid"
          >
            {organizations.map((org) => {
              const id = org.organization_id ?? org.id;

              return (
                <article
                  key={id}
                  className="sp-org-card"
                >
                  <div>

                    <span className="sp-org-card-tag">
                      🐾 Refugio aliado
                    </span>

                    <h2 className="sp-org-card-name">
                      {org.name}
                    </h2>

                    {org.address && (
                      <p className="sp-org-card-info">
                        📍 {org.address}
                      </p>
                    )}

                    {org.phone && (
                      <p className="sp-org-card-info">
                        📞 {org.phone}
                      </p>
                    )}

                    {org.email && (
                      <p className="sp-org-card-info">
                        ✉️ {org.email}
                      </p>
                    )}

                  </div>

                  <div>
                    <button
                      type="button"
                      className="sp-btn-primary sp-org-card-button"
                      onClick={() =>
                        onSelectOrganization?.(id)
                      }
                    >
                      Ver animales de esta organización →
                    </button>
                  </div>

                </article>
              );
            })}
          </section>
        )}

        <BotanicalFooterArt />

      </main>

          <footer className="sp-footer-wrap">
        <div className="sp-footer">
          <div className="sp-footer-bottom">
            <span>
              © {new Date().getFullYear()} SafePaws ·
              Santuario y adopción
            </span>

            <span>
              Hecho con ternura para quienes esperan un hogar
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
