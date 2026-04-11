import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth endpoints
export const authAPI = {
  register: (email, password) => api.post('/auth/register', { email, password }),
  login: (email, password) => api.post('/auth/login', { email, password })
}

// Session endpoints
export const sessionAPI = {
  createSession: (content = '') => api.post('/sessions', { content }),
  getSessions: () => api.get('/sessions'),
  getSession: (sessionId) => api.get(`/sessions/${sessionId}`),
  updateSession: (sessionId, content) => api.put(`/sessions/${sessionId}`, { content }),
  deleteSession: (sessionId) => api.delete(`/sessions/${sessionId}`),
  recordPasteEvent: (sessionId, metadata) => api.post(`/sessions/${sessionId}/paste-events`, metadata)
}

export default api
