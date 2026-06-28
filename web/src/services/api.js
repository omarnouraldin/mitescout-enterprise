const BASE = import.meta.env.VITE_API_URL || '';

const getToken = () => localStorage.getItem('token');

async function request(method, path, body) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || `HTTP ${res.status}`); }
  return res.json();
}

export const api = {
  login: (email, password) => request('POST', '/api/auth/login', { email, password }),
  getFleet: () => request('GET', '/api/fleet'),
  getStats: () => request('GET', '/api/fleet/stats'),
  getHeatmap: () => request('GET', '/api/scans/heatmap'),
  getScans: (params = {}) => request('GET', `/api/scans?${new URLSearchParams(params)}`),
  getIpm: (risk) => request('GET', `/api/biologist/ipm/${risk}`),
  getBiologistQueue: () => request('GET', '/api/biologist/queue'),
  labelScan: (id, label, notes) => request('PATCH', `/api/biologist/queue/${id}`, { label, notes }),
  getCatalog: () => request('GET', '/api/orders/catalog'),
  getOrders: () => request('GET', '/api/orders'),
  placeOrder: (order) => request('POST', '/api/orders', order),
};
