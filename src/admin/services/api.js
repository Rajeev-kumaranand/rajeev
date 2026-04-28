/**
 * Lightweight API client for the admin panel.
 * Reads the base URL from VITE_API_URL (falls back to /api).
 * Injects Authorization: Bearer <token> when a token is present in localStorage.
 */

const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'admin_token';

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

async function request(method, path, body) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${BASE_URL}${path}`, options);

  // 204 No Content — return null
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.error || `HTTP ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  get:    (path)         => request('GET',    path),
  post:   (path, body)   => request('POST',   path, body),
  put:    (path, body)   => request('PUT',    path, body),
  delete: (path)         => request('DELETE', path),
};

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  me:    ()                   => api.get('/auth/me'),
};

// ── Profile ───────────────────────────────────────────────────────────────────
export const profileApi = {
  get:    ()       => api.get('/profile'),
  update: (fields) => api.put('/profile', fields),
};

// ── Projects ──────────────────────────────────────────────────────────────────
export const projectsApi = {
  list:   (featured) => api.get(`/projects${featured ? '?featured=true' : ''}`),
  get:    (id)       => api.get(`/projects/${id}`),
  create: (data)     => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id)       => api.delete(`/projects/${id}`),
};

// ── Work Projects ─────────────────────────────────────────────────────────────
export const workProjectsApi = {
  list:   ()         => api.get('/work-projects'),
  get:    (slug)     => api.get(`/work-projects/${slug}`),
  create: (data)     => api.post('/work-projects', data),
  update: (id, data) => api.put(`/work-projects/${id}`, data),
  delete: (id)       => api.delete(`/work-projects/${id}`),
};

// ── Project Media ─────────────────────────────────────────────────────────────
export const projectMediaApi = {
  list:   (wpId)              => api.get(`/work-projects/${wpId}/media`),
  create: (wpId, data)        => api.post(`/work-projects/${wpId}/media`, data),
  update: (wpId, mId, data)   => api.put(`/work-projects/${wpId}/media/${mId}`, data),
  delete: (wpId, mId)         => api.delete(`/work-projects/${wpId}/media/${mId}`),
};

// ── Projects Media (regular projects) ────────────────────────────────────────
export const projectsMediaApi = {
  list:   (projectId)              => api.get(`/projects/${projectId}/media`),
  create: (projectId, data)        => api.post(`/projects/${projectId}/media`, data),
  update: (projectId, mId, data)   => api.put(`/projects/${projectId}/media/${mId}`, data),
  delete: (projectId, mId)         => api.delete(`/projects/${projectId}/media/${mId}`),
};

// ── Experience ────────────────────────────────────────────────────────────────
export const experienceApi = {
  list:   ()         => api.get('/experience'),
  create: (data)     => api.post('/experience', data),
  update: (id, data) => api.put(`/experience/${id}`, data),
  delete: (id)       => api.delete(`/experience/${id}`),
};

// ── Tech Stack ────────────────────────────────────────────────────────────────
export const techStackApi = {
  list:         ()                  => api.get('/tech-stack'),
  createGroup:  (data)              => api.post('/tech-stack/groups', data),
  updateGroup:  (gId, data)         => api.put(`/tech-stack/groups/${gId}`, data),
  deleteGroup:  (gId)               => api.delete(`/tech-stack/groups/${gId}`),
  createItem:   (gId, data)         => api.post(`/tech-stack/groups/${gId}/items`, data),
  updateItem:   (gId, iId, data)    => api.put(`/tech-stack/groups/${gId}/items/${iId}`, data),
  deleteItem:   (gId, iId)          => api.delete(`/tech-stack/groups/${gId}/items/${iId}`),
};

// ── Gallery ───────────────────────────────────────────────────────────────────
export const galleryApi = {
  list:   ()         => api.get('/gallery'),
  create: (data)     => api.post('/gallery', data),
  update: (id, data) => api.put(`/gallery/${id}`, data),
  delete: (id)       => api.delete(`/gallery/${id}`),
};

// ── Contact ───────────────────────────────────────────────────────────────────
export const contactApi = {
  list:   ()   => api.get('/contact'),
  delete: (id) => api.delete(`/contact/${id}`),
};

// ── Footer ────────────────────────────────────────────────────────────────────
export const footerApi = {
  get:    ()       => api.get('/footer'),
  update: (data)   => api.put('/footer', data),
};

// ── Settings ──────────────────────────────────────────────────────────────────
export const settingsApi = {
  update: (data)   => api.put('/auth/settings', data),
};

// ── Upload ────────────────────────────────────────────────────────────────────
export const uploadApi = {
  upload: (file) => {
    const form = new FormData();
    form.append('file', file);
    const token = localStorage.getItem(TOKEN_KEY);
    return fetch(`${BASE_URL}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }).then(async (res) => {
      const data = await res.json().catch(() => null);
      if (!res.ok) throw Object.assign(new Error(data?.error || `HTTP ${res.status}`), { status: res.status });
      return data;
    });
  },
};
