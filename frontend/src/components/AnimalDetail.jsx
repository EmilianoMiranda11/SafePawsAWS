import { useEffect, useId, useRef } from 'react';
import { getActiveCareLabels, parseCareAndStory } from '../utils/animalCare';
import PetPortrait from './PetPortrait';
import '../pages/sanctuary.css';

const styles = {
  dialog: {
    width: 'min(45rem, calc(100% - 2rem))',
    maxHeight: 'calc(100dvh - 2rem)',
    padding: 'clamp(.8rem, 3vw, 1.55rem)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--surface-soft)',
    color: 'var(--ink)',
    boxShadow: 'var(--shadow-lg)',
  },
  portrait: {
    position: 'relative',
    display: 'grid',
    placeItems: 'center',
    minHeight: '4rem',
    background: '#eaf0eb',
    borderRadius: 'var(--radius-md)',
  },
  illustration: {
    width: 'min(100%, 23rem)',
    height: 'clamp(10rem, 35vw, 16rem)',
    display: 'grid',
    alignItems: 'end',
  },
  species: {
    position: 'absolute',
    top: '.75rem',
    left: '.75rem',
    background: 'var(--surface-soft)',
  },
  close: {
    position: 'absolute',
    top: '.75rem',
    right: '.75rem',
    width: '2.65rem',
    height: '2.65rem',
    padding: 0,
    borderRadius: '50%',
    fontSize: '1.4rem',
  },
  body: {
    padding: 'clamp(1rem, 4vw, 2rem) clamp(0rem, 2vw, 1rem) .5rem',
  },
  title: {
    margin: '.25rem 0 1.25rem',
    font: '700 clamp(1.75rem, 5vw, 2.5rem)/1.1 "Fraunces", Georgia, serif',
  },
  facts: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 9rem), 1fr))',
    gap: '.65rem',
    margin: '0 0 1rem',
  },
  fact: {
    background: 'var(--bg-sand)',
    borderRadius: 'var(--radius-sm)',
    padding: '.8rem',
    overflowWrap: 'anywhere',
  },
  factLabel: {
    color: 'var(--ink-soft)',
    fontSize: '.75rem',
    textTransform: 'uppercase',
  },
  factValue: { margin: '.25rem 0 0', fontWeight: 700 },
  story: {
    margin: '0 0 1rem',
    padding: '1rem',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-sand)',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    gap: '.65rem',
    flexWrap: 'wrap',
    overflowWrap: 'anywhere',
  },
};

function genderLabel(value) {
  const gender = String(value ?? '').trim();
  const labels = { MACHO: 'Macho', HEMBRA: 'Hembra' };
  return labels[gender.toUpperCase()] || gender || 'Sin especificar';
}

function ageLabel(age) {
  if (age == null || age === '') return 'Sin especificar';
  if (age === 0) return 'Menos de un año';
  return age === 1 ? '1 año' : `${age} años`;
}

export default function AnimalDetail({ animal, loading, statusLabel, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;

    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus();
    };
  }, []);

  const gender = genderLabel(animal.gender ?? animal.sex);
  const careLabels = getActiveCareLabels(animal);
  const { story } = parseCareAndStory(animal.description || '');
  const facts = [
    ['Edad aprox.', ageLabel(animal.age)],
    ['Raza', animal.breed || 'Sin especificar'],
    ['Sexo', gender],
  ];

  return (
    <dialog
      ref={dialogRef}
      className="rescue-dialog"
      style={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div style={styles.portrait}>
        {!loading && (
          <>
            <div style={styles.illustration}>
              <PetPortrait species={animal.species} />
            </div>
            <span className="pill" style={styles.species}>
              {animal.species || 'Rescatado'} · {gender}
            </span>
          </>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          style={styles.close}
          onClick={onClose}
          aria-label="Cerrar ficha"
        >
          ×
        </button>
      </div>

      <div style={styles.body}>
        <span style={styles.factLabel}>Historia de rescate</span>
        <h2 id={titleId} style={styles.title}>
          {loading ? 'Cargando ficha…' : `Conoce a ${animal.name || 'este rescatado'}`}
        </h2>

        {loading ? (
          <p role="status">Consultando información…</p>
        ) : (
          <>
            <dl style={styles.facts}>
              {facts.map(([label, value]) => (
                <div key={label} style={styles.fact}>
                  <dt style={styles.factLabel}>{label}</dt>
                  <dd style={styles.factValue}>{value}</dd>
                </div>
              ))}
            </dl>

            {careLabels.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  gap: '.45rem',
                  flexWrap: 'wrap',
                  marginBottom: '1rem',
                }}
              >
                {careLabels.map((label) => (
                  <span
                    key={label}
                    className="pill ok"
                    style={{
                      background: 'rgba(107, 142, 120, 0.16)',
                      color: '#26332B',
                    }}
                  >
                    ✓ {label}
                  </span>
                ))}
              </div>
            )}

            {story && <p style={styles.story}>{story}</p>}

            <div style={styles.footer}>
              {statusLabel && <span className="pill ok">{statusLabel}</span>}
              <small>ID: {animal.animal_id ?? animal.id}</small>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}