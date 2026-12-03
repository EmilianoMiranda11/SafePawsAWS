import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AnimalDetail from '../components/AnimalDetail';
import FloralDecoration from '../components/FloralDecoration';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './AdoptionsPage.css';

const ADOPTION_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'APPROVED', label: 'Aprobada' },
  { value: 'REJECTED', label: 'Rechazada' },
];

const ANIMAL_STATUS_LABELS = {
  AVAILABLE: 'Disponible',
  IN_ADOPTION: 'En proceso',
  ADOPTED: 'Adoptado',
};

function normalizeList(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
}

function normalizeAdoption(adoption) {
  return {
    ...adoption,
    id: adoption.adoption_id ?? adoption.id,
    applicant_name: adoption.adopter_name ?? adoption.applicant_name,
    applicant_contact: adoption.adopter_email ?? adoption.applicant_contact,
  };
}

function normalizeStatus(status = 'PENDING') {
  const st = String(status).toUpperCase();
  if (st === 'APPROVED' || st === 'APROBADA') return 'APPROVED';
  if (st === 'REJECTED' || st === 'RECHAZADA') return 'REJECTED';
  return 'PENDING';
}

function getAdoptionBadge(status = 'PENDING') {
  const st = normalizeStatus(status);
  if (st === 'APPROVED') return { label: 'Aprobada', cls: 'ok' };
  if (st === 'REJECTED') return { label: 'Rechazada', cls: 'danger' };
  return { label: 'Pendiente', cls: 'warn' };
}

function formatShortId(id = '') {
  const str = String(id);
  if (str.length <= 12) return str;
  return `${str.slice(0, 8)}…`;
}

export default function AdoptionsPage() {
  const { role } = useAuth();
  const canCreate = role === 'ADMIN' || role === 'CAPTURISTA';
  const canChangeStatus = role === 'ADMIN';

  const [adoptions, setAdoptions] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [selected, setSelected] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [animalDetail, setAnimalDetail] = useState(null);
  const [loadingAnimal, setLoadingAnimal] = useState(false);
  const animalDetailRequest = useRef(0);

  const [animalId, setAnimalId] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [applicantContact, setApplicantContact] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [adoptionsRes, animalsRes] = await Promise.all([
        api.listAdoptions(),
        api.listAnimals().catch(() => []),
      ]);
      setAdoptions(normalizeList(adoptionsRes, 'adoptions').map(normalizeAdoption));
      setAnimals(normalizeList(animalsRes, 'animals'));
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las solicitudes de adopción.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCopyId = async (id) => {
    if (!id) return;
    try {
      await navigator.clipboard.writeText(String(id));
      setCopiedId(String(id));
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
    }
  };

  const filteredAdoptions = useMemo(() => {
    if (statusFilter === 'ALL') return adoptions;
    return adoptions.filter((item) => normalizeStatus(item.status) === statusFilter);
  }, [adoptions, statusFilter]);

  const counts = useMemo(() => {
    return adoptions.reduce(
      (acc, item) => {
        const st = normalizeStatus(item.status);
        acc.ALL += 1;
        acc[st] += 1;
        return acc;
      },
      { ALL: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 }
    );
  }, [adoptions]);

  const handleViewDetail = async (id) => {
    setLoadingDetail(true);
    setSelected({ id });
    setError('');
    try {
      const data = await api.getAdoption(id);
      setSelected(normalizeAdoption(data?.adoption ?? data?.data ?? data));
    } catch (err) {
      setSelected(null);
      setError(err.message || 'No se pudo cargar el detalle de la solicitud.');
    } finally {
      setLoadingDetail(false);
    }
  };

  function closeAnimalDetail() {
    animalDetailRequest.current += 1;
    setAnimalDetail(null);
    setLoadingAnimal(false);
  }

  async function openAnimalDetail(targetAnimalId) {
    const requestId = ++animalDetailRequest.current;
    setAnimalDetail({ animal_id: targetAnimalId });
    setLoadingAnimal(true);
    setError('');

    try {
      const response = await api.getAnimal(targetAnimalId);
      const animal = response?.animal ?? response?.data ?? response;

      if (!(animal?.animal_id ?? animal?.id)) {
        throw new Error('La API no devolvió la ficha del animal.');
      }

      if (animalDetailRequest.current === requestId) setAnimalDetail(animal);
    } catch (err) {
      if (animalDetailRequest.current === requestId) {
        setAnimalDetail(null);
        setError(err.message || 'No se pudo cargar la ficha del animal.');
      }
    } finally {
      if (animalDetailRequest.current === requestId) setLoadingAnimal(false);
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setNotice('');

    try {
      await api.createAdoption({
        animal_id: animalId.trim(),
        applicant_name: applicantName.trim(),
        applicant_contact: applicantContact.trim(),
        notes: notes.trim() || null,
      });
      setAnimalId('');
      setApplicantName('');
      setApplicantContact('');
      setNotes('');
      setNotice('Solicitud de adopción registrada correctamente.');
      await loadData();
    } catch (err) {
      setError(err.message || 'No se pudo crear la solicitud.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    setNotice('');
    try {
      await api.updateAdoptionStatus(id, { status });
      setNotice('Estado de la solicitud actualizado.');
      await loadData();
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (err) {
      setError(err.message || 'No se pudo cambiar el estado de la solicitud.');
    }
  };

  return (
    <section>
      <div className="hero-banner hero-banner--floral">
        <FloralDecoration />
        <div>
          <span className="hero-kicker">🏡 Hogares en Proceso</span>
          <h1 className="hero-title">Solicitudes de adopción</h1>
          <p className="hero-subtitle">
            Registra familias interesadas y gestiona la aprobación de cada adopción.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-glass"
            onClick={loadData}
            disabled={loading}
          >
            ↻ Actualizar
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {canCreate && (
        <div className="card adoption-form-card">
          <div className="adoption-form-heading">
            <span className="adoption-section-icon" aria-hidden="true">✿</span>
            <div>
              <span className="adoption-section-eyebrow">NUEVA FAMILIA</span>
              <h2>Registrar solicitud de adopción</h2>
              <p>Completa los datos para dar seguimiento al proceso de adopción.</p>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleCreate}>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="adoption-animal-id">Animal</label>
                {animals.length > 0 ? (
                  <select
                    id="adoption-animal-id"
                    required
                    value={animalId}
                    onChange={(e) => setAnimalId(e.target.value)}
                  >
                    <option value="">Selecciona un animal...</option>
                    {animals.map((animal) => {
                      const id = animal.animal_id ?? animal.id;
                      return (
                        <option key={id} value={id}>
                          {animal.name} ({animal.species || 'Mascota'}) — #{formatShortId(id)}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    id="adoption-animal-id"
                    type="text"
                    required
                    placeholder="ID del animal"
                    value={animalId}
                    onChange={(e) => setAnimalId(e.target.value)}
                  />
                )}
              </div>

              <div className="field">
                <label htmlFor="applicant-name">Nombre del solicitante</label>
                <input
                  id="applicant-name"
                  type="text"
                  required
                  placeholder="Nombre completo de quien adopta"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="applicant-contact">Teléfono o correo</label>
                <input
                  id="applicant-contact"
                  type="text"
                  required
                  placeholder="Ej. 443-123-4567 o correo@ejemplo.com"
                  value={applicantContact}
                  onChange={(e) => setApplicantContact(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="adoption-notes">Notas de entrevista / hogar</label>
                <input
                  id="adoption-notes"
                  type="text"
                  placeholder="Observaciones relevantes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="adoption-form-actions">
              <button type="submit" className="btn btn-primary adoption-submit-button" disabled={submitting}>
                {submitting ? 'Registrando...' : '+ Crear solicitud'}
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="adoption-list-section" aria-labelledby="adoption-list-title">
        <div className="adoption-list-heading">
          <div>
            <span className="adoption-section-eyebrow">SEGUIMIENTO</span>
            <h2 id="adoption-list-title">Todas las solicitudes</h2>
            <p>Consulta a las familias interesadas y revisa el avance de cada proceso.</p>
          </div>
          {!loading && adoptions.length > 0 && (
            <div className="adoption-list-count" aria-live="polite">
              <strong>{filteredAdoptions.length}</strong>
              <span>{filteredAdoptions.length === 1 ? 'solicitud' : 'solicitudes'}</span>
            </div>
          )}
        </div>

        {!loading && adoptions.length > 0 && (
          <div className="adoption-filters" role="group" aria-label="Filtrar solicitudes por estado">
            {[
              { key: 'ALL', label: `Todas (${counts.ALL})` },
              { key: 'PENDING', label: `Pendientes (${counts.PENDING})` },
              { key: 'APPROVED', label: `Aprobadas (${counts.APPROVED})` },
              { key: 'REJECTED', label: `Rechazadas (${counts.REJECTED})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`adoption-filter-button ${statusFilter === tab.key ? 'is-active' : ''}`}
                aria-pressed={statusFilter === tab.key}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="state-box">
            <span className="state-emoji">🏡</span>
            Cargando solicitudes de adopción...
          </div>
        ) : filteredAdoptions.length === 0 ? (
          <div className="state-box">
            <span className="state-emoji">📍</span>
            {adoptions.length === 0
              ? 'Aún no hay solicitudes de adopción registradas.'
              : 'No hay solicitudes con este estado.'}
          </div>
        ) : (
          <div className="card table-wrap adoption-table-card">
          <FloralDecoration compact />
            <table className="adoption-table">
            <thead>
              <tr>
                <th scope="col">Folio</th>
                <th scope="col">Adoptando a...</th>
                <th scope="col">Solicitante</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdoptions.map((item) => {
                const badge = getAdoptionBadge(item.status);
                const currentSt = normalizeStatus(item.status);

                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <code
                          title={item.id}
                          style={{
                            fontSize: '0.82rem',
                            background: 'var(--bg)',
                            padding: '0.2rem 0.45rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                          }}
                        >
                          #{formatShortId(item.id)}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyId(item.id)}
                          title="Copiar ID completo"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            color: 'var(--ink-soft)',
                            padding: '0.15rem 0.3rem',
                          }}
                        >
                          {copiedId === String(item.id) ? '✓' : 'Copiar'}
                        </button>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 700 }}>
                        {item.animal_name || 'Mascota'}
                      </div>
                      {item.animal_id && !item.animal_name && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-soft)' }}>
                          #{formatShortId(item.animal_id)}
                        </div>
                      )}
                    </td>

                    <td>
                      <div style={{ fontWeight: 700 }}>{item.applicant_name || '—'}</div>
                      {item.applicant_contact && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>
                          {item.applicant_contact}
                        </div>
                      )}
                    </td>

                    <td>
                      <span className={`pill ${badge.cls}`}>{badge.label}</span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          flexWrap: 'nowrap',
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.42rem 0.72rem', fontSize: '0.85rem' }}
                          onClick={() => handleViewDetail(item.id)}
                        >
                          Expediente
                        </button>

                        {item.animal_id && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '0.42rem 0.72rem', fontSize: '0.85rem' }}
                            onClick={() => openAnimalDetail(item.animal_id)}
                          >
                            Ficha
                          </button>
                        )}

                        {canChangeStatus && (
                          <select
                            aria-label={`Estado de solicitud ${item.id}`}
                            value={currentSt}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            style={{
                              padding: '0.42rem 0.6rem',
                              borderRadius: '10px',
                              border: '1px solid var(--border)',
                              background: 'var(--surface-soft)',
                              fontWeight: 600,
                              fontSize: '0.85rem',
                            }}
                          >
                            {ADOPTION_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </section>

      {animalDetail && (
        <AnimalDetail
          animal={animalDetail}
          loading={loadingAnimal}
          statusLabel={
            ANIMAL_STATUS_LABELS[animalDetail.status] ??
            animalDetail.status ??
            'Registrado'
          }
          onClose={closeAnimalDetail}
        />
      )}

      {selected && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal-card"
            style={{ maxWidth: '580px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header adoption-file-header">
              <FloralDecoration compact />
              <div>
                <span
                  style={{
                    fontSize: '0.74rem',
                    opacity: 0.85,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    fontWeight: 700,
                  }}
                >
                  Expediente de adopción
                </span>
                <h2 style={{ margin: '0.2rem 0 0', fontSize: '1.35rem' }}>
                  {selected.applicant_name || `Solicitud #${formatShortId(selected.id)}`}
                </h2>
                {selected.id && (
                  <div
                    style={{
                      marginTop: '0.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      fontSize: '0.78rem',
                      opacity: 0.85,
                    }}
                  >
                    <code>ID: {selected.id}</code>
                    <button
                      type="button"
                      onClick={() => handleCopyId(selected.id)}
                      style={{
                        background: 'rgba(255,255,255,0.18)',
                        border: 'none',
                        color: 'inherit',
                        borderRadius: '6px',
                        padding: '0.1rem 0.4rem',
                        cursor: 'pointer',
                        fontSize: '0.72rem',
                      }}
                    >
                      {copiedId === String(selected.id) ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn btn-glass"
                onClick={() => setSelected(null)}
              >
                Cerrar
              </button>
            </div>

            <div className="modal-body">
              {loadingDetail ? (
                <p style={{ color: 'var(--ink-soft)' }}>Cargando expediente...</p>
              ) : (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                      gap: '0.85rem',
                    }}
                  >
                    <div
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          textTransform: 'uppercase',
                          color: 'var(--ink-soft)',
                          fontWeight: 700,
                          marginBottom: '0.3rem',
                        }}
                      >
                        Estado
                      </div>
                      <span className={`pill ${getAdoptionBadge(selected.status).cls}`}>
                        {getAdoptionBadge(selected.status).label}
                      </span>
                    </div>

                    <div
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          textTransform: 'uppercase',
                          color: 'var(--ink-soft)',
                          fontWeight: 700,
                          marginBottom: '0.3rem',
                        }}
                      >
                        Animal
                      </div>
                      <div style={{ fontWeight: 700 }}>
                        {selected.animal_name || 'Sin nombre'}
                      </div>
                      {selected.animal_id && (
                        <code style={{ fontSize: '0.75rem', color: 'var(--ink-soft)' }}>
                          {formatShortId(selected.animal_id)}
                        </code>
                      )}
                    </div>

                    <div
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          textTransform: 'uppercase',
                          color: 'var(--ink-soft)',
                          fontWeight: 700,
                          marginBottom: '0.3rem',
                        }}
                      >
                        Solicitante
                      </div>
                      <div style={{ fontWeight: 700 }}>
                        {selected.applicant_name || '—'}
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          textTransform: 'uppercase',
                          color: 'var(--ink-soft)',
                          fontWeight: 700,
                          marginBottom: '0.3rem',
                        }}
                      >
                        Contacto
                      </div>
                      <div style={{ fontWeight: 600, wordBreak: 'break-word' }}>
                        {selected.applicant_contact || '—'}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: '0.9rem',
                      padding: '0.9rem 1rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      background: 'var(--bg)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        color: 'var(--ink-soft)',
                        fontWeight: 700,
                        marginBottom: '0.3rem',
                      }}
                    >
                      Notas de seguimiento
                    </div>
                    <p style={{ margin: 0, fontSize: '0.92rem' }}>
                      {selected.notes || 'Sin notas registradas para esta solicitud.'}
                    </p>
                  </div>

                  {selected.animal_id && (
                    <div
                      style={{
                        marginTop: '1rem',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '0.5rem',
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          const target = selected.animal_id;
                          setSelected(null);
                          openAnimalDetail(target);
                        }}
                      >
                        Ver ficha del animal
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}