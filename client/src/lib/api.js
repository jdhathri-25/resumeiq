const BASE = import.meta.env.VITE_API_URL || '/api';

const getToken = () => localStorage.getItem('resumeiq_token');

const req = async (path, options = {}) => {
  const token = getToken();
  const headers = {
    ...(options.body && !(options.body instanceof FormData) && { 'Content-Type': 'application/json' }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code;
    err.data = data;
    throw err;
  }

  return data;
};

// Auth
export const authApi = {
  register: (body) => req('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => req('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  googleLogin: (idToken) => req('/auth/google', { method: 'POST', body: JSON.stringify({ idToken }) }),
  me: () => req('/auth/me'),
  linkGoogle: (idToken) => req('/auth/link-google', { method: 'POST', body: JSON.stringify({ idToken }) }),
  unlinkGoogle: () => req('/auth/unlink-google', { method: 'POST' }),
};

// Resumes
export const resumeApi = {
  upload: (formData) => req('/resumes/upload', { method: 'POST', body: formData }),
  importText: (text) => req('/resumes/import-text', { method: 'POST', body: JSON.stringify({ text }) }),
  importUrl: (url) => req('/resumes/import-url', { method: 'POST', body: JSON.stringify({ url }) }),
  list: () => req('/resumes'),
  delete: (id) => req(`/resumes/${id}`, { method: 'DELETE' }),
};

// Analysis
export const analysisApi = {
  analyze: (body) => req('/analyze', { method: 'POST', body: JSON.stringify(body) }),
  list: () => req('/analyses'),
  get: (id) => req(`/analyses/${id}`),
  getPublicReport: (uuid) => req(`/report/${uuid}`),
};

// Jobs
export const jobsApi = {
  search: (params) => {
    const qs = new URLSearchParams(params).toString();
    return req(`/jobs/search?${qs}`);
  },
  forMe: () => req('/jobs/for-me'),
};

// Careers
export const careersApi = {
  roles: () => req('/careers/roles'),
};

// Admin
export const adminApi = {
  stats: () => req('/admin/stats'),
};

// Health
export const healthApi = {
  check: () => req('/health'),
};
