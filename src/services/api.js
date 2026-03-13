import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://testy-checker.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // send HttpOnly cookies
});

// Attach access token from store
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => (error ? prom.reject(error) : prom.resolve(token)));
  failedQueue = [];
};

// Handle 401 → refresh token → retry
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Never attempt refresh if the user is not authenticated (no session exists)
      if (!useAuthStore.getState().isAuthenticated) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = res.data.data.accessToken;

        useAuthStore.getState().setToken(newToken);

        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Show toast for non-401 API errors
    const message = error.response?.data?.message || 'Something went wrong';
    if (error.response?.status !== 401) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
};

// Questions
export const questionsAPI = {
  getRandom: (params) => api.get('/questions/random', { params }),
  getOne: (id) => api.get(`/questions/${id}`),
  create: (data) => api.post('/questions', data),
  update: (id, data) => api.patch(`/questions/${id}`, data),
  remove: (id) => api.delete(`/questions/${id}`),
  bulkImport: (data) => api.post('/questions/bulk-import', data),
};

// Tests
export const testsAPI = {
  start: (data) => api.post('/tests/start', data),
  submit: (id, data) => api.post(`/tests/${id}/submit`, data),
  getHistory: (params) => api.get('/tests/history', { params }),
  getSession: (id) => api.get(`/tests/${id}`),
};

// Analytics
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getSubject: (subject) => api.get(`/analytics/subject/${subject}`),
  getWeakAreas: () => api.get('/analytics/weak-areas'),
  getSmartReview: () => api.get('/analytics/smart-review'),
};

// Bookmarks
export const bookmarksAPI = {
  getAll: () => api.get('/bookmarks'),
  add: (questionId, note) => api.post('/bookmarks', { questionId, note }),
  remove: (questionId) => api.delete(`/bookmarks/${questionId}`),
};

// Certificates
export const certificatesAPI = {
  getAll: () => api.get('/certificates'),
  verify: (verificationId) => api.get(`/certificates/verify/${verificationId}`),
  generate: (sessionId) => api.post(`/certificates/generate/${sessionId}`, {}, { responseType: 'blob' }),
};

export default api;
