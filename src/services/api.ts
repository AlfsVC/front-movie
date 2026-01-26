/// <reference types="vite/client" />
import axios from 'axios';
import { normalizeMovie, normalizeMovies } from '../utils/movieMapper';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    // Log de error detallado para debugging
    console.error('API Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authService = {
  register: (username: string, email: string, firstName: string, lastName: string, password: string, invitationCode?: string) =>
    api.post('/auth/register', { username, email, firstName, lastName, password, invitationCode }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
  getInvitationCode: () => api.get('/auth/invitation-code'),
  validateInvitationCode: (code: string) =>
    api.post('/auth/validate-code', { invitationCode: code }),
};

// Movies endpoints
export const moviesService = {
  search: (query: string, page?: number) =>
    api.get('/movies/search', { params: { q: query, page } }).then(res => ({
      ...res,
      data: normalizeMovies(res.data)
    } as any)),
  getPopular: (page?: number) =>
    api.get('/movies/popular', { params: { page } }).then(res => ({
      ...res,
      data: normalizeMovies(res.data)
    } as any)),
  getUpcoming: (page?: number) =>
    api.get('/movies/upcoming', { params: { page } }).then(res => ({
      ...res,
      data: normalizeMovies(res.data)
    } as any)),
  getGenres: () =>
    api.get('/movies/genres'),
  getDetails: (movieId: number) =>
    api.get(`/movies/${movieId}`).then(res => ({
      ...res,
      data: normalizeMovie(res.data)
    } as any)),
};

// Favorites endpoints
export const favoritesService = {
  getAll: () => api.get('/favorites'),
  add: (movieId: number) =>
    api.post('/favorites', { movieId }),
  delete: (movieId: number) =>
    api.delete(`/favorites/${movieId}`),
  check: (movieId: number) =>
    api.get(`/favorites/check/${movieId}`),
};

// Matches endpoints
export const matchesService = {
  getAll: () => api.get('/matches'),
  create: (targetUserId: string) =>
    api.post('/matches', { targetUserId }),
  createWithUsername: (targetUsername: string) =>
    api.post('/matches', { targetUsername }),
  accept: (matchId: string) =>
    api.put(`/matches/${matchId}/accept`),
  reject: (matchId: string) =>
    api.put(`/matches/${matchId}/reject`),
  getCommonMovies: (matchId: string) =>
    api.get(`/matches/${matchId}/common-movies`),
};

// Watched endpoints
export const watchedService = {
  getAll: (matchId: string) => api.get('/watched', { params: { matchId } }),
  add: (movieId: number, matchId: string) =>
    api.post('/watched', { movieId, matchId }),
  update: (watchedId: string, rating: number) =>
    api.put(`/watched/${watchedId}`, { rating }),
  delete: (watchedId: string) =>
    api.delete(`/watched/${watchedId}`),
  getStats: (matchId: string) =>
    api.get(`/watched/match/${matchId}/stats`),
};

// Users endpoints
export const usersService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) =>
    api.put('/users/profile', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/users/change-password', { currentPassword, newPassword }),
  getStats: () => api.get('/users/stats'),
  search: (query: string) =>
    api.get('/users/search', { params: { query } }),
  deleteAccount: () =>
    api.delete('/users/account'),
};

// Notifications endpoints
export const notificationService = {
  getAll: () => api.get('/notifications'),
  markAsRead: (notificationId: string) =>
    api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () =>
    api.put('/notifications/read-all'),
  delete: (notificationId: string) =>
    api.delete(`/notifications/${notificationId}`),
};

// Notes endpoints
export const notesService = {
  get: (matchId: string, movieId?: number) =>
    api.get('/notes', { params: { matchId, movieId } }),
  add: (matchId: string, movieId: number, note: string) =>
    api.post('/notes', { matchId, movieId, note }),
  delete: (noteId: string) =>
    api.delete(`/notes/${noteId}`),
};

export default api;
