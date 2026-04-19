// src/utils/api.js
const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('cs_token');
}

async function request(method, path, body) {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  login: (email, password) => request('POST', '/api/auth/login', { email, password }),
  getCompanies: () => request('GET', '/api/companies'),
  createCompany: (data) => request('POST', '/api/companies', data),
  updateCompany: (id, data) => request('PUT', `/api/companies/${id}`, data),
  deleteCompany: (id) => request('DELETE', `/api/companies/${id}`),
  getExperiences: (filters = {}) => {
    const q = new URLSearchParams(filters).toString();
    return request('GET', `/api/experiences${q ? '?' + q : ''}`);
  },
  createExperience: (data) => request('POST', '/api/experiences', data),
  updateExperience: (id, data) => request('PUT', `/api/experiences/${id}`, data),
  deleteExperience: (id) => request('DELETE', `/api/experiences/${id}`),
  getLogs: () => request('GET', '/api/logs'),
};
