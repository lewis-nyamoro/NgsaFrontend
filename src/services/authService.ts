import api from './api';
import { apiEndpoints } from '@/lib/config';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
}

export const authService = {
  login: async (credentials: LoginCredentials) => {
    const response = await api.post(apiEndpoints.login, credentials);
    return response.data;
  },

  register: async (data: RegisterData) => {
    const response = await api.post(apiEndpoints.register, data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post(apiEndpoints.logout);
    return response.data;
  },

  refreshToken: async (refreshToken: string) => {
    const response = await api.post(apiEndpoints.refresh, { refreshToken });
    return response.data;
  },
};
