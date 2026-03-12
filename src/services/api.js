import axios from 'axios';

const api = axios.create({
  baseURL: 'https://financial-transaction-api-production-3651.up.railway.app',
});

// Adiciona o token JWT automaticamente em todos os pedidos
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;