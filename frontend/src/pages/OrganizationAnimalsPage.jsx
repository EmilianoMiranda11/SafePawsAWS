import { useEffect, useMemo, useState } from 'react';
import PetPortrait from '../components/PetPortrait';
import FloralDecoration from '../components/FloralDecoration';
import { api } from '../services/api';
import {
  getActiveCareLabels,
  parseCareAndStory,
} from '../utils/animalCare';

import './HomePage.css';
import './OrganizationAnimalsPage.css';

function isDog(animal) {
  return /perr|dog|canin/i.test(
    String(animal?.species || '')
  );
}

function isCat(animal) {
  return /gat|cat|felin/i.test(
    String(animal?.species || '')
  );
}

function isAvailable(animal) {
  const st = String(
    animal?.status || 'AVAILABLE'
  ).toUpperCase();

  return st === 'AVAILABLE' || st === 'DISPONIBLE';
}

function genderLabel(gender) {
  const g = String(gender || '').toUpperCase();

  if (g === 'MACHO') return 'Macho';
  if (g === 'HEMBRA') return 'Hembra';

  return gender || 'Sin especificar';
}

function ageLabel(age) {
  if (age === 0) return 'Menos de 1 año';
  if (!age && age !== 0) return 'Edad por confirmar';

  return age === 1 ? '1 año' : `${age} años`;
}

function BotanicalFooterArt() {
  return (
    <div
      className="sp-catalog-botanical"
      aria-hidden="true"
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

function SpeciesCarousel({
  id,
  title,
  subtitle,
  animals,
  emptyText,
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [animals.length]);

  const total = animals.length;
  const safeIndex = total > 0 ? index % total : 0;

  const current =
    total > 0 ? animals[safeIndex] : null;

  const cares = current
    ? getActiveCareLabels(current)
    : [];

  const parsed = current
    ? parseCareAndStory(current.description)
    : { story: '' };

  const prev = () => {
    if (total <= 1) return;

    setIndex((i) =>
      i === 0 ? total - 1 : i - 1
    );
  };

  const next = () => {
    if (total <= 1) return;

    setIndex((i) =>
      i === total - 1 ? 0 : i + 1
    );
  };

  return (
    <section
      id={id}
      className="sp-catalog-carousel"
    >
      <div className="sp-catalog-carousel-header">
        <div>
          <h2 className="sp-catalog-section-title">
            {title}
          </h2>

          <p className="sp-catalog-section-subtitle">
            {subtitle}
          </p>
        </div>

        {total > 0 && (
          <span className="sp-catalog-counter">
            {safeIndex + 1} de {total}
          </span>
        )}
      </div>

      {!current ? (
        <div className="sp-catalog-empty">
          {emptyText}
        </div>
      ) : (
        <div className="sp-catalog-pet-card">

          <div className="sp-catalog-pet-grid">

            {}

            <div className="sp-catalog-portrait">
              <div className="sp-catalog-portrait-inner">
                <PetPortrait species={current.species} />
              </div>
            </div>

            {}

            <div className="sp-catalog-pet-information">

              <div className="sp-catalog-pet-labels">
                <span className="sp-catalog-available">
                  Disponible para adoptar
                </span>

                {current.breed && (
                  <span className="sp-catalog-breed">
                    · {current.breed}
                  </span>
                )}
              </div>

              <h3 className="sp-catalog-pet-name">
                {current.name}
              </h3>

              <div className="sp-catalog-pet-details">
                <span>
                  🎂 {ageLabel(current.age)}
                </span>

                <span>
                  · ⚥ {genderLabel(current.gender)}
                </span>
              </div>

              {/* ETIQUETAS DE CUIDADOS */}

              {cares.length > 0 && (
                <div className="sp-catalog-care-labels">
                  {cares.map((label) => (
                    <span
                      key={label}
                      className="sp-catalog-care-label"
                    >
                      ✓ {label}
                    </span>
                  ))}
                </div>
              )}

              {}

              {parsed.story && (
                <p className="sp-catalog-pet-story">
                  {parsed.story}
                </p>
              )}

            </div>
          </div>

          {}

          {total > 1 && (
            <div className="sp-catalog-controls">

              <button
                type="button"
                className="sp-btn-secondary sp-catalog-previous"
                onClick={prev}
              >
                ← Anterior
              </button>

              <div className="sp-catalog-indicators">
                {animals.map((a, i) => (
                  <button
                    key={a.animal_id ?? a.id ?? i}
                    type="button"
                    aria-label={`Ver ficha ${i + 1}: ${a.name}`}
                    aria-pressed={i === safeIndex}
                    onClick={() => setIndex(i)}
                    className={`sp-indicator ${
                      i === safeIndex ? 'active' : ''
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                className="sp-btn-secondary sp-catalog-next"
                onClick={next}
              >
                Siguiente →
              </button>

            </div>
          )}

        </div>
      )}
    </section>
  );
}

export default function OrganizationAnimalsPage({
  organizationId,
  onBackOrganizations,
  onBackHome,
  onGoToLogin,
}) {
  const [animals, setAnimals] = useState([]);
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setOrgName('');
      setAnimals([]);

      try {
        const orgRes = await api.listOrganizations();

        const list = Array.isArray(orgRes)
          ? orgRes
          : Array.isArray(orgRes?.organizations)
          ? orgRes.organizations
          : Array.isArray(orgRes?.data)
          ? orgRes.data
          : [];

        const matched = list.find(
          (o) =>
            String(o.organization_id ?? o.id) ===
            String(organizationId)
        );

        if (active && matched?.name) {
          setOrgName(matched.name);
        }
      } catch {
        // Se conserva el título predeterminado.
      }

      try {
        const res =
          await api.listOrganizationAnimals(
            organizationId
          );

        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.animals)
          ? res.animals
          : Array.isArray(res?.data)
          ? res.data
          : [];

        if (active) {
          setAnimals(list);
        }
      } catch {
        if (active) {
          setAnimals([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [organizationId]);

  const availablePets = useMemo(
    () => animals.filter((a) => isAvailable(a)),
    [animals]
  );

  const dogs = useMemo(
    () => availablePets.filter((a) => isDog(a)),
    [availablePets]
  );

  const cats = useMemo(
    () => availablePets.filter((a) => isCat(a)),
    [availablePets]
  );

  const displayTitle = orgName || 'Organización';

  return (
    <div className="sp-home sp-catalog-page">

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
              <span>{displayTitle}</span>
            </div>
          </a>

          <nav className="sp-nav" aria-label="Navegación">
            <a
              href="#organizaciones"
              className="sp-nav-link"
              onClick={(e) => {
                e.preventDefault();
                onBackOrganizations?.();
              }}
            >
              Otras organizaciones
            </a>
          </nav>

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

      {}

      <main className="sp-main">

        <div className="sp-catalog-content">

          {/* ENCABEZADO DE LA ORGANIZACIÓN */}

          <div className="sp-catalog-hero-wrapper">

            {/* FLECHA CIRCULAR LATERAL */}

            <button
              type="button"
              className="sp-catalog-back-button"
              onClick={onBackOrganizations}
              aria-label="Volver a organizaciones"
              title="Volver a organizaciones"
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

            <section className="sp-catalog-hero">
              <FloralDecoration />

              <span className="sp-story-tag">
                CATÁLOGO DE ADOPCIÓN
              </span>

              <h1 className="sp-catalog-title">
                {displayTitle}
              </h1>

              <p className="sp-catalog-description">
                Peluditos disponibles registrados por
                esta organización.
              </p>

            </section>

          </div>

          <div
            className="sp-catalog-species-summary"
            role="group"
            aria-label="Animales disponibles por especie"
          >
            <div className="sp-catalog-species-badge sp-catalog-species-badge-dogs">
              <span className="sp-catalog-species-icon" aria-hidden="true">
              </span>
              <span>Perritos</span>
              <span className="sp-catalog-species-count" aria-hidden="true">
                {dogs.length}
              </span>
            </div>

            <div className="sp-catalog-species-badge sp-catalog-species-badge-cats">
              <span className="sp-catalog-species-icon" aria-hidden="true">
              </span>
              <span>Gatitos</span>
              <span className="sp-catalog-species-count" aria-hidden="true">
                {cats.length}
              </span>
            </div>
          </div>

          {}

          {loading ? (
            <div className="sp-catalog-loading">
              Cargando peluditos disponibles...
            </div>
          ) : (
            <>
              <SpeciesCarousel
                id="carrusel-perritos"
                title="Perritos disponibles"
                subtitle={`Compañeros caninos en adopción de ${displayTitle}`}
                animals={dogs}
                emptyText="Por el momento no hay perritos disponibles."
              />

              <SpeciesCarousel
                id="carrusel-gatitos"
                title="Gatitos disponibles"
                subtitle={`Compañeros felinos en adopción de ${displayTitle}`}
                animals={cats}
                emptyText="Por el momento no hay gatitos disponibles."
              />
            </>
          )}

          <BotanicalFooterArt />

        </div>
      </main>

      {}

      <footer className="sp-footer-wrap">
        <div className="sp-footer">
          <div className="sp-footer-bottom">

            <span>
              © {new Date().getFullYear()} SafePaws ·{' '}
              {displayTitle}
            </span>

            <span>
              Hecho con ternura para quienes esperan
              un hogar
            </span>

          </div>
        </div>
      </footer>

    </div>
  );
}
