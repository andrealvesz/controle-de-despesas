import axios from 'axios';
import { getAuthToken } from './auth-token';

// Instância única da API de login/sincronização (ver docs/adr/0005-sincronizacao-com-a-api.md).
export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
