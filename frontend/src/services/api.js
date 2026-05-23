import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Task APIs
export const getTasks = (filters = {}) =>
  axios.get(`${BASE}/tasks`, { params: filters }).then(r => r.data);

export const createTask = (data) =>
  axios.post(`${BASE}/tasks`, data).then(r => r.data);

export const updateTask = (id, data) =>
  axios.put(`${BASE}/tasks/${id}`, data).then(r => r.data);

export const deleteTask = (id) =>
  axios.delete(`${BASE}/tasks/${id}`).then(r => r.data);

// Analytics API
export const getAnalytics = () =>
  axios.get(`${BASE}/analytics`).then(r => r.data);

// Agent API
export const chatWithAgent = (message, conversation_history = []) =>
  axios.post(`${BASE}/agent/chat`, { message, conversation_history }).then(r => r.data);
