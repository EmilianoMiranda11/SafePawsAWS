export const CARE_OPTIONS = [
  { key: 'vaccinated', label: 'Vacunado' },
  { key: 'sterilized', label: 'Esterilizado' },
  { key: 'dewormed', label: 'Desparasitado' },
  { key: 'sociable', label: 'Sociable' },
];

export const DEFAULT_CARE = {
  vaccinated: false,
  sterilized: false,
  dewormed: false,
  sociable: false,
};

const CARE_PREFIX_REGEX = /^\[Cuidados:\s*([^\]]*)\]\s*\n?/i;

export function parseCareAndStory(rawDescription = '') {
  const text = String(rawDescription || '');
  const match = text.match(CARE_PREFIX_REGEX);

  if (!match) {
    return {
      care: { ...DEFAULT_CARE },
      story: text.trim(),
    };
  }

  const parts = match[1]
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const care = {
    vaccinated: parts.some((p) => p.includes('vacun')),
    sterilized: parts.some((p) => p.includes('esteril')),
    dewormed: parts.some((p) => p.includes('desparas')),
    sociable: parts.some((p) => p.includes('sociab')),
  };

  const story = text.slice(match[0].length).trim();

  return { care, story };
}

export function buildDescriptionWithCare(care, story) {
  const activeLabels = CARE_OPTIONS
    .filter((opt) => Boolean(care?.[opt.key]))
    .map((opt) => opt.label);

  const cleanStory = String(story || '').trim();

  if (activeLabels.length === 0) {
    return cleanStory || null;
  }

  const careLine = `[Cuidados: ${activeLabels.join(', ')}]`;
  return cleanStory ? `${careLine}\n${cleanStory}` : careLine;
}

export function getActiveCareLabels(animal) {
  const { care } = parseCareAndStory(animal?.description || '');
  return CARE_OPTIONS
    .filter((opt) => Boolean(care[opt.key]))
    .map((opt) => opt.label);
}