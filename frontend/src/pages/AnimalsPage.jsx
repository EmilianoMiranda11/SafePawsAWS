import { useCallback, useEffect, useRef, useState } from 'react';
import AnimalDetail from '../components/AnimalDetail';
import FloralDecoration from '../components/FloralDecoration';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  buildDescriptionWithCare,
  CARE_OPTIONS,
  DEFAULT_CARE,
  getActiveCareLabels,
  parseCareAndStory,
} from '../utils/animalCare';

const EMPTY_FORM = {
  name: '',
  species: '',
  breed: '',
  age: '',
  gender: '',
  status: 'AVAILABLE',
  care: { ...DEFAULT_CARE },
  description: '',
};

const STATUS = {
  AVAILABLE: { label: 'Disponible', filter: 'Disponibles', cls: 'ok' },
  IN_ADOPTION: { label: 'En proceso', filter: 'En proceso', cls: 'warn' },
  ADOPTED: { label: 'Adoptado', filter: 'Adoptados', cls: 'neutral' },
};

const STATS = [
  { key: 'ALL', label: 'Total en sistema', icon: '🐾' },
  { key: 'AVAILABLE', label: 'Disponibles', icon: '🟢', color: 'var(--emerald-soft)' },
  { key: 'IN_ADOPTION', label: 'En proceso', icon: '↺', color: 'var(--amber-soft)' },
  { key: 'ADOPTED', label: 'Adoptados', icon: '🫂', color: 'var(--peach-soft)' },
];

function getAnimalId(animal) {
  return animal?.animal_id ?? animal?.id;
}

function getStatusKey(value) {
  const status = String(value ?? '').trim().toUpperCase();

  if (status === 'DISPONIBLE') return 'AVAILABLE';
  if (['IN_PROCESS', 'EN_PROCESO', 'PENDING'].includes(status)) return 'IN_ADOPTION';
  if (status === 'ADOPTADO') return 'ADOPTED';

  return status;
}

function getStatusBadge(value) {
  return STATUS[getStatusKey(value)] ?? { label: value || 'Registrado', cls: 'ok' };
}

function getSpeciesVisual(species) {
  const value = String(species ?? '');

  if (/gat|cat|felin/i.test(value)) return { emoji: '🐱', tone: 'cat' };
  if (/perr|dog|canin/i.test(value)) return { emoji: '🐶', tone: 'dog' };

  return { emoji: '🐾', tone: '' };
}

function getGender(animal) {
  return String(animal.gender ?? animal.sex ?? '').trim();
}

function getGenderLabel(animal) {
  const gender = getGender(animal);
  const labels = { MACHO: 'Macho', HEMBRA: 'Hembra' };

  return labels[gender.toUpperCase()] || gender || 'Sin especificar';
}

function normalizeList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.animals)) return response.animals;
  if (Array.isArray(response?.data)) return response.data;

  return [];
}

export default function AnimalsPage() {
  const { role } = useAuth();
  const canCreateOrEdit = role === 'ADMIN' || role === 'CAPTURISTA';
  const canDelete = role === 'ADMIN';

  const [animals, setAnimals] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const detailRequest = useRef(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAnimalId, setEditingAnimalId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const formRef = useRef(null);

  const fetchAnimals = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setAnimals(normalizeList(await api.listAnimals()));
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los animales.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnimals();
  }, [fetchAnimals]);

  useEffect(() => {
    if (formOpen) {
      formRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [formOpen]);

  const filteredAnimals = statusFilter === 'ALL'
    ? animals
    : animals.filter((animal) => getStatusKey(animal.status) === statusFilter);

  function closeDetail() {
    detailRequest.current += 1;
    setSelectedAnimal(null);
    setLoadingDetail(false);
  }

  async function handleViewDetail(animalId) {
    const requestId = ++detailRequest.current;

    setLoadingDetail(true);
    setSelectedAnimal({ animal_id: animalId });
    setError('');

    try {
      const response = await api.getAnimal(animalId);
      const animal = response?.animal ?? response?.data ?? response;

      if (!getAnimalId(animal)) {
        throw new Error('La API no devolvió la ficha del animal.');
      }

      if (detailRequest.current === requestId) {
        setSelectedAnimal(animal);
      }
    } catch (err) {
      if (detailRequest.current === requestId) {
        setSelectedAnimal(null);
        setError(err.message || 'No se pudo obtener el detalle del animal.');
      }
    } finally {
      if (detailRequest.current === requestId) {
        setLoadingDetail(false);
      }
    }
  }

  function openCreateForm() {
    setEditingAnimalId(null);
    setForm({
      ...EMPTY_FORM,
      care: { ...DEFAULT_CARE },
    });
    setFormError('');
    setNotice('');
    setFormOpen(true);
  }

  function openEditForm(animal) {
    const gender = getGender(animal);
    const normalizedGender = gender.toUpperCase();
    const status = getStatusKey(animal.status);
    const parsed = parseCareAndStory(animal.description || '');

    setEditingAnimalId(getAnimalId(animal));
    setForm({
      name: animal.name || '',
      species: animal.species || '',
      breed: animal.breed || '',
      age: animal.age ?? '',
      gender: ['MACHO', 'HEMBRA'].includes(normalizedGender)
        ? normalizedGender
        : gender,
      status: STATUS[status] ? status : 'AVAILABLE',
      care: parsed.care,
      description: parsed.story,
    });
    setFormError('');
    setNotice('');
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingAnimalId(null);
    setForm({
      ...EMPTY_FORM,
      care: { ...DEFAULT_CARE },
    });
    setFormError('');
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function toggleCare(key) {
    setForm((previous) => ({
      ...previous,
      care: {
        ...previous.care,
        [key]: !previous.care?.[key],
      },
    }));
  }

  async function handleSubmitForm(event) {
    event.preventDefault();
    setFormError('');
    setNotice('');

    const name = form.name.trim();
    const species = form.species.trim();

    if (!name || !species) {
      setFormError('Escribe el nombre y la especie del animal.');
      return;
    }

    const payload = {
      name,
      species,
      breed: form.breed.trim() || null,
      age: form.age === '' ? null : Number(form.age),
      gender: form.gender || null,
      description: buildDescriptionWithCare(form.care, form.description),
    };

    setSaving(true);

    try {
      if (editingAnimalId !== null) {
        await api.updateAnimal(editingAnimalId, { ...payload, status: form.status });
        setNotice('Ficha del animal actualizada correctamente.');
      } else {
        await api.createAnimal(payload);
        setNotice('Nuevo animal registrado en el refugio.');
      }

      closeForm();
      await fetchAnimals();
    } catch (err) {
      setFormError(err.message || 'No se pudo guardar la información del animal.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(animalId) {
    setError('');
    setNotice('');

    try {
      await api.deleteAnimal(animalId);

      if (getAnimalId(selectedAnimal) === animalId) {
        closeDetail();
      }

      setNotice('Registro eliminado del catálogo.');
      await fetchAnimals();
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el animal.');
    }
  }

  return (
    <section>
      <div className="hero-banner hero-banner--floral">
        <FloralDecoration />
        <div>
          <span className="hero-kicker">🐾 Catálogo del Santuario</span>
          <h1 className="hero-title">Nuestros rescatados buscando hogar</h1>
          <p className="hero-subtitle">
            Consulta cada ficha, actualiza su progreso y prepara su próxima adopción responsable.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-glass"
            onClick={fetchAnimals}
            disabled={loading}
          >
            ↻ Actualizar
          </button>

          {canCreateOrEdit && (
            <button
              type="button"
              className="btn btn-warm"
              onClick={openCreateForm}
              disabled={saving}
            >
              + Registrar rescatado
            </button>
          )}
        </div>
      </div>

      <div className="stats-row">
        {STATS.map(({ key, label, icon, color }) => (
          <div className="stat-card" key={key}>
            <div>
              <div className="stat-label">{label}</div>
              <div className="stat-value">
                {key === 'ALL'
                  ? animals.length
                  : animals.filter((animal) => getStatusKey(animal.status) === key).length}
              </div>
            </div>
            <div className="stat-icon" style={{ background: color }} aria-hidden="true">
              {icon}
            </div>
          </div>
        ))}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {formOpen && canCreateOrEdit && (
        <div
          ref={formRef}
          className="card"
          style={{ marginBottom: '1.5rem', scrollMarginTop: '6rem' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
              {editingAnimalId === null ? 'Registrar nuevo rescatado' : 'Editar ficha de rescatado'}
            </h2>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeForm}
              disabled={saving}
              aria-label="Cerrar formulario"
            >
              ✕
            </button>
          </div>

          {formError && <div className="alert alert-error" role="alert">{formError}</div>}

          <form className="form-grid" onSubmit={handleSubmitForm}>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="animal-name">Nombre</label>
                <input
                  id="animal-name"
                  name="name"
                  required
                  placeholder="Ej. Luna, Max, Canela"
                  value={form.name}
                  onChange={updateField}
                />
              </div>

              <div className="field">
                <label htmlFor="animal-species">Especie</label>
                <input
                  id="animal-species"
                  name="species"
                  required
                  placeholder="Ej. Perro, Gato"
                  value={form.species}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="animal-breed">Raza</label>
                <input
                  id="animal-breed"
                  name="breed"
                  placeholder="Ej. Mestizo, Labrador"
                  value={form.breed}
                  onChange={updateField}
                />
              </div>

              <div className="field">
                <label htmlFor="animal-age">Edad</label>
                <input
                  id="animal-age"
                  name="age"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Ej. 2"
                  value={form.age}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="animal-gender">Sexo</label>
                <select
                  id="animal-gender"
                  name="gender"
                  value={form.gender}
                  onChange={updateField}
                >
                  <option value="">Selecciona...</option>
                  <option value="MACHO">Macho</option>
                  <option value="HEMBRA">Hembra</option>
                  {form.gender && !['MACHO', 'HEMBRA'].includes(form.gender) && (
                    <option value={form.gender}>{form.gender}</option>
                  )}
                </select>
              </div>

              <div className="field">
                <label htmlFor="animal-status">Estado</label>
                <select
                  id="animal-status"
                  name="status"
                  value={form.status}
                  onChange={updateField}
                  disabled={editingAnimalId === null}
                >
                  {Object.entries(STATUS).map(([value, { label }]) => (
                    <option value={value} key={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink)' }}>
                Cuidados médicos y convivencia
              </span>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.55rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '14px',
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)',
                }}
              >
                {CARE_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form.care?.[opt.key])}
                      onChange={() => toggleCare(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="animal-description">Historia / Descripción</label>
              <textarea
                id="animal-description"
                name="description"
                rows="3"
                placeholder="Carácter, historia de rescate, convivencia con niños u otras mascotas..."
                value={form.description}
                onChange={updateField}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar ficha'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeForm}
                disabled={saving}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <div className="chip-group">
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'ALL' ? 'active' : ''}`}
            aria-pressed={statusFilter === 'ALL'}
            onClick={() => setStatusFilter('ALL')}
          >
            Todos ({animals.length})
          </button>

          {Object.entries(STATUS).map(([key, { filter }]) => (
            <button
              type="button"
              className={`filter-chip ${statusFilter === key ? 'active' : ''}`}
              aria-pressed={statusFilter === key}
              onClick={() => setStatusFilter(key)}
              key={key}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="state-box" role="status">
          <span className="state-emoji" aria-hidden="true">🐾</span>
          Cargando catálogo de animales...
        </div>
      ) : filteredAnimals.length === 0 ? (
        !error && (
          <div className="state-box">
            <span className="state-emoji" aria-hidden="true">🏡</span>
            No hay animales en esta categoría por el momento.
          </div>
        )
      ) : (
        <div className="grid-cards">
          {filteredAnimals.map((animal) => {
            const animalId = getAnimalId(animal);
            const visual = getSpeciesVisual(animal.species);
            const badge = getStatusBadge(animal.status);
            const careLabels = getActiveCareLabels(animal);
            const { story } = parseCareAndStory(animal.description || '');

            return (
              <article key={animalId} className="pet-card">
                <div>
                  <div className={`pet-cover ${visual.tone}`}>
                    <div className="pet-emoji" aria-hidden="true">{visual.emoji}</div>
                    <span className={`pill ${badge.cls}`}>{badge.label}</span>
                  </div>

                  <div className="pet-body">
                    <div>
                      <h2 className="pet-title">{animal.name || 'Sin nombre'}</h2>
                      <p className="pet-breed-line">
                        {animal.species || 'Especie no definida'}
                        {animal.breed ? ` · ${animal.breed}` : ''}
                      </p>
                    </div>

                    <div className="tag-row">
                      <span className="info-tag">🎂 Edad: {animal.age ?? 'N/D'}</span>
                      <span className="info-tag">⚥ {getGenderLabel(animal)}</span>
                      {careLabels.map((label) => (
                        <span
                          key={label}
                          className="info-tag"
                          style={{
                            background: 'rgba(107, 142, 120, 0.16)',
                            color: '#26332B',
                          }}
                        >
                          ✓ {label}
                        </span>
                      ))}
                    </div>

                    {story && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.88rem',
                          color: 'var(--ink-soft)',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {story}
                      </p>
                    )}

                    <div className="card-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleViewDetail(animalId)}
                        disabled={!animalId}
                      >
                        Ver ficha
                      </button>

                      {canCreateOrEdit && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => openEditForm(animal)}
                          disabled={!animalId || saving}
                        >
                          Editar
                        </button>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => handleDelete(animalId)}
                          disabled={!animalId || saving}
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedAnimal && (
        <AnimalDetail
          animal={selectedAnimal}
          loading={loadingDetail}
          statusLabel={getStatusBadge(selectedAnimal.status).label}
          onClose={closeDetail}
        />
      )}
    </section>
  );
}