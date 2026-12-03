
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

let authToken = null;
let onUnauthorizedCallback = null;

export function setApiToken(token) {
  authToken = token || null;
}

export function setOnUnauthorized(callback) {
  onUnauthorizedCallback = callback;
}

async function request(
  path,
  { method = 'GET', body, auth = true } = {}
) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (auth && authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined
        ? JSON.stringify(body)
        : undefined,
    });
  } catch {
    throw new Error(
      'No fue posible conectar con el servidor de SafePaws.'
    );
  }

  let payload = null;

  const contentType =
    response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (response.status === 401 && auth) {
    if (typeof onUnauthorizedCallback === 'function') {
      onUnauthorizedCallback();
    }

    const err = new Error(
      payload?.message ||
      payload?.error ||
      'Tu sesión expiró o no es válida. Inicia sesión de nuevo.'
    );

    err.status = 401;

    throw err;
  }

  if (!response.ok) {
    const err = new Error(
      payload?.message ||
      payload?.error ||
      `Error en la petición (${response.status}).`
    );

    err.status = response.status;
    err.payload = payload;

    throw err;
  }

  return payload;
}

export const api = {

  listOrganizations() {
    return request('/organizations', {
      method: 'GET',
      auth: false,
    });
  },

  listOrganizationAnimals(organizationId) {
    return request(
      `/organizations/${encodeURIComponent(organizationId)}/animals`,
      {
        method: 'GET',
        auth: false,
      }
    );
  },

  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: credentials,
      auth: false,
    });
  },

  register(credentials) {
    return request('/auth/register', {
      method: 'POST',
      body: credentials,
      auth: true,
    });
  },

  listAnimals() {
    return request('/animals');
  },

  getAnimal(id) {
    return request(`/animals/${id}`);
  },

  createAnimal(data) {
    return request('/animals', {
      method: 'POST',
      body: data,
    });
  },

  updateAnimal(id, data) {
    return request(`/animals/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  deleteAnimal(id) {
    return request(`/animals/${id}`, {
      method: 'DELETE',
    });
  },

  listAdoptions() {
    return request('/adoptions');
  },

  getAdoption(id) {
    return request(`/adoptions/${id}`);
  },

  createAdoption(data) {
    return request('/adoptions', {
      method: 'POST',
      body: {
        animal_id: data.animal_id,
        adopter_name: data.adopter_name ?? data.applicant_name,
        adopter_email: data.adopter_email ?? data.applicant_contact ?? null,
      },
    });
  },

  updateAdoptionStatus(id, data) {
    return request(`/adoptions/${id}/status`, {
      method: 'PATCH',
      body: data,
    });
  },

  listUsers() {
    return request('/users');
  },

  getUser(id) {
    return request(`/users/${id}`);
  },

  updateUser(id, data) {
    const action = Object.hasOwn(data, 'role')
      ? 'role'
      : 'status';

    return request(`/users/${id}/${action}`, {
      method: 'PATCH',
      body: data,
    });
  },
  registerOrganization(data) {
    return request('/auth/register-organization', {
      method: 'POST',
      body: data,
      auth: false,
    });
  },

};
