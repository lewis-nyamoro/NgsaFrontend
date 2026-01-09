import api from './api';
import { apiEndpoints } from '@/lib/config';

export const dashboardService = {
  // Statistiques générales
  getStats: async () => {
    const response = await api.get(apiEndpoints.dashboardStats);
    return response.data;
  },

  // Note de santé de l'entreprise
  getHealthScore: async () => {
    const response = await api.get(apiEndpoints.dashboardHealth);
    return response.data;
  },

  // Données du dashboard
  getDashboardData: async () => {
    const response = await api.get(apiEndpoints.dashboard);
    return response.data;
  },
};
