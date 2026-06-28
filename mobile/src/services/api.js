import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

const getToken = () => AsyncStorage.getItem('auth_token');

export const api = {
  async request(method, path, body, isFormData = false) {
    const token = await getToken();
    const headers = { Authorization: token ? `Bearer ${token}` : undefined };
    if (!isFormData) headers['Content-Type'] = 'application/json';

    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Network error' }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  },

  get: (path) => api.request('GET', path),
  post: (path, body) => api.request('POST', path, body),
  postForm: (path, formData) => api.request('POST', path, formData, true),
  patch: (path, body) => api.request('PATCH', path, body),

  // Auth
  login: (email, password) => api.post('/api/auth/login', { email, password }),

  // Scans
  submitScan: (formData) => api.postForm('/api/scans', formData),
  batchSync: (scans) => api.post('/api/scans/batch', { scans }),
  getScans: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/api/scans?${qs}`);
  },

  // IPM
  getIpm: (riskLevel) => api.get(`/api/biologist/ipm/${riskLevel}`),

  // Zones
  getZones: (farm_id) => api.get(`/api/zones?farm_id=${farm_id}`),
};
