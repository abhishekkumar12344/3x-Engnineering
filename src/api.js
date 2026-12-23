import axios from 'axios';
import { mockDemoRequest } from './demo';
const api = axios.create({ baseURL: '/api', withCredentials: true });
api.defaults.adapter = mockDemoRequest;
let accessToken = null;
let csrfToken = null;
export const setAccessToken = (token) => { accessToken = token; };
export const setCsrfToken = (token) => { csrfToken = token; };
api.interceptors.request.use((c) => {
  if (accessToken) c.headers.Authorization = `Bearer ${accessToken}`;
  if (['post', 'put', 'patch', 'delete'].includes(c.method?.toLowerCase()) && csrfToken) {
    c.headers['X-CSRF-Token'] = csrfToken;
  }
  return c;
});
let refreshing = null;
api.interceptors.response.use((r) => r, async (err) => {
  const orig = err.config;
  if (err.response?.status === 401 && !orig._retry && !orig.url?.includes('/auth/')) {
    orig._retry = true;
    refreshing ||= api.post('/auth/refresh', {})
      .then(({ data }) => { setAccessToken(data.accessToken); setCsrfToken(data.csrfToken); return data; })
      .finally(() => { refreshing = null; });
    try { await refreshing; return api(orig); }
    catch { setAccessToken(null); setCsrfToken(null); window.location.href = '/login'; }
  }
  return Promise.reject(err);
});
export const errMsg = (e) => e.response?.data?.details ? Object.entries(e.response.data.details).map(([k, v]) => `${k}: ${v}`).join('; ') : e.response?.data?.error || 'Something went wrong. Check your connection and try again.';
export default api;
