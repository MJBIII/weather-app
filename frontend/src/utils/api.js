import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000/api' });

// ── Weather ──────────────────────────────────────────────────────────────────
export const getCurrentWeather = (location) =>
  api.get('/weather/current', { params: { location } }).then(r => r.data);

export const getForecast = (location) =>
  api.get('/weather/forecast', { params: { location } }).then(r => r.data);

// ── CRUD ─────────────────────────────────────────────────────────────────────
export const getAllSearches = (params = {}) =>
  api.get('/searches', { params }).then(r => r.data);

export const getSearch = (id) =>
  api.get(`/searches/${id}`).then(r => r.data);

export const createSearch = (data) =>
  api.post('/searches', data).then(r => r.data);

export const updateSearch = (id, data) =>
  api.put(`/searches/${id}`, data).then(r => r.data);

export const deleteSearch = (id) =>
  api.delete(`/searches/${id}`).then(r => r.data);

export const deleteManySearches = (ids) =>
  api.delete('/searches', { data: { ids } }).then(r => r.data);

// ── Extras ───────────────────────────────────────────────────────────────────
export const getYouTubeVideos = (location) =>
  api.get('/extras/youtube', { params: { location } }).then(r => r.data);

export const getMapData = (params) =>
  api.get('/extras/map', { params }).then(r => r.data);

export const getAirQuality = (lat, lon) =>
  api.get('/extras/airquality', { params: { lat, lon } }).then(r => r.data);

// ── Export ───────────────────────────────────────────────────────────────────
export const exportData = (format) => {
  window.open(`/api/export/${format}`, '_blank');
};