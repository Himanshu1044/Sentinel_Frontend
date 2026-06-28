import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sentinel_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sentinel_token')
      localStorage.removeItem('sentinel_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
}

// ─── Incidents ───────────────────────────────────────────────────────────────

export const incidentAPI = {
  getAll: (params) => api.get('/api/incidents', { params }),
  getById: (id) => api.get(`/api/incidents/${id}`),
  getMine: () => api.get('/api/incidents/my'),
  create: (data) => api.post('/api/incidents', data),
  update: (id, data) => api.put(`/api/incidents/${id}`, data),
  delete: (id) => api.delete(`/api/incidents/${id}`),
  uploadImage: (id, formData) =>
    api.post(`/api/incidents/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export const adminAPI = {
  getPending: () => api.get('/api/admin/incidents/pending'),
  getAll: () => api.get('/api/admin/incidents'),
  approve: (id) => api.patch(`/api/admin/incidents/${id}/status`,{status:'approved'}),
  reject: (id) => api.patch(`/api/admin/incidents/${id}/status`,{status:'rejected'}),
  getStats: () => api.get('/api/admin/stats'),
}

export default api
