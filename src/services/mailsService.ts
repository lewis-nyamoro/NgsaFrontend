import api, { uploadWithProgress } from './api';
import { apiEndpoints } from '@/lib/config';

export interface MailData {
  subject: string;
  content: string;
  recipient?: string;
  category?: string;
  attachments?: File[];
}

export const mailsService = {
  // Créer un courrier
  create: async (data: MailData, onProgress?: (progress: number) => void) => {
    const formData = new FormData();
    formData.append('subject', data.subject);
    formData.append('content', data.content);
    if (data.recipient) formData.append('recipient', data.recipient);
    if (data.category) formData.append('category', data.category);
    
    if (data.attachments) {
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });
    }

    if (onProgress) {
      return uploadWithProgress(apiEndpoints.mailsCreate, formData, onProgress);
    }
    
    const response = await api.post(apiEndpoints.mailsCreate, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Analyser un courrier entrant avec IA
  analyzeIncoming: async (file: File, onProgress?: (progress: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);

    if (onProgress) {
      const response = await uploadWithProgress(apiEndpoints.mailsIncoming, formData, onProgress);
      return response.data;
    }
    
    const response = await api.post(apiEndpoints.mailsIncoming, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Liste des courriers avec pagination
  getList: async (params?: { page?: number; limit?: number; category?: string; status?: string }) => {
    const response = await api.get(apiEndpoints.mailsList, { params });
    return response.data;
  },

  // Détails d'un courrier
  getById: async (id: string) => {
    const response = await api.get(apiEndpoints.mailsById(id));
    return response.data;
  },

  // Mettre à jour un courrier
  update: async (id: string, data: Partial<MailData>) => {
    const response = await api.put(apiEndpoints.mailsById(id), data);
    return response.data;
  },

  // Supprimer un courrier
  delete: async (id: string) => {
    const response = await api.delete(apiEndpoints.mailsById(id));
    return response.data;
  },
};
