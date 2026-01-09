import api from './api';
import { apiEndpoints } from '@/lib/config';

export const notificationsService = {
  // Liste des notifications
  getList: async (params?: { page?: number; limit?: number; unreadOnly?: boolean }) => {
    const response = await api.get(apiEndpoints.notifications, { params });
    return response.data;
  },

  // Marquer comme lu
  markAsRead: async (notificationIds: string[]) => {
    const response = await api.post(apiEndpoints.notificationsMarkRead, { notificationIds });
    return response.data;
  },

  // Marquer toutes comme lues
  markAllAsRead: async () => {
    const response = await api.post(apiEndpoints.notificationsMarkRead + '/all');
    return response.data;
  },
};
