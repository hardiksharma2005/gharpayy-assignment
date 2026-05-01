import axios from 'axios';

const client = axios.create({ baseURL: 'http://localhost:3001/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const login = (email, password) => client.post('/auth/login', { email, password });
export const getMe = () => client.get('/auth/me');

export const getUsers = () => client.get('/users');

export const getLeads = (params) => client.get('/leads', { params });
export const getLead = (id) => client.get(`/leads/${id}`);
export const createLead = (data) => client.post('/leads', data);
export const updateLead = (id, data) => client.patch(`/leads/${id}`, data);
export const deleteLead = (id) => client.delete(`/leads/${id}`);

export const getVisits = (params) => client.get('/visits', { params });
export const createVisit = (data) => client.post('/visits', data);
export const deleteVisit = (id) => client.delete(`/visits/${id}`);

export const getDashboard = () => client.get('/dashboard');
