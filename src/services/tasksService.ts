import api from './api';
import { apiEndpoints } from '@/lib/config';

export interface TaskData {
  title: string;
  description?: string;
  dueDate?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assignedTo?: string;
  projectId?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  relanceChannels?: string[];
}

export const tasksService = {
  // Créer une tâche
  create: async (data: TaskData) => {
    const response = await api.post(apiEndpoints.actions, data);
    return response.data;
  },

  // Liste des tâches
  getList: async (params?: { 
    page?: number; 
    limit?: number; 
    status?: string;
    assignedTo?: string;
    projectId?: string;
  }) => {
    const response = await api.get(apiEndpoints.actions, { params });
    return response.data;
  },

  // Détails d'une tâche
  getById: async (id: string) => {
    const response = await api.get(apiEndpoints.actionsById(id));
    return response.data;
  },

  // Mettre à jour une tâche
  update: async (id: string, data: Partial<TaskData>) => {
    const response = await api.put(apiEndpoints.actionsById(id), data);
    return response.data;
  },

  // Supprimer une tâche
  delete: async (id: string) => {
    const response = await api.delete(apiEndpoints.actionsById(id));
    return response.data;
  },

  // Synthèse quotidienne IA
  getDailySummary: async () => {
    const response = await api.get(apiEndpoints.actions + '/daily-summary');
    return response.data;
  },

  // Réaffecter une tâche
  reassign: async (id: string, newAssignee: string) => {
    const response = await api.post(apiEndpoints.actionsById(id) + '/reassign', { assignedTo: newAssignee });
    return response.data;
  },
};
