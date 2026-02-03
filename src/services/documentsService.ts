import api, { uploadWithProgress } from './api';
import { apiEndpoints } from '@/lib/config';

export interface DocumentUploadData {
  file: File;
  category: string;
  momentFort?: string;
  plan?: string;
  description?: string;
}

export const documentsService = {
  // Upload de document avec analyse IA
  upload: async (data: DocumentUploadData, onProgress?: (progress: number) => void) => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('category', data.category);
    if (data.momentFort) formData.append('momentFort', data.momentFort);
    if (data.plan) formData.append('plan', data.plan);
    if (data.description) formData.append('description', data.description);

    if (onProgress) {
      const response = await uploadWithProgress(apiEndpoints.documentsUpload, formData, onProgress);
      return response.data;
    }
    
    const response = await api.post(apiEndpoints.documentsUpload, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Liste des documents
  getList: async (params?: { 
    page?: number; 
    limit?: number; 
    category?: string; 
    momentFort?: string;
    plan?: string;
    search?: string;
  }) => {
    const response = await api.get(apiEndpoints.documentsList, { params });
    return response.data;
  },

  // Détails d'un document
  getById: async (id: string) => {
    const response = await api.get(apiEndpoints.documentsById(id));
    return response.data;
  },

  // Partage sécurisé (génération de lien tokenisé)
  share: async (id: string, options: { expiresIn?: number; password?: string }) => {
    const response = await api.post(apiEndpoints.documentsShare, { documentId: id, ...options });
    return response.data;
  },

  // Mettre à jour un document
  update: async (id: string, data: Partial<DocumentUploadData>) => {
    const response = await api.put(apiEndpoints.documentsById(id), data);
    return response.data;
  },

  // Supprimer un document
  delete: async (id: string) => {
    const response = await api.delete(apiEndpoints.documentsById(id));
    return response.data;
  },

  // Télécharger un document
  download: async (id: string) => {
    const response = await api.get(apiEndpoints.documentsById(id) + '/download', {
      responseType: 'blob',
    });
    return response.data;
  },

  // Batch upload avec plan par défaut
  batchUpload: async (
    files: File[], 
    options?: { 
      category?: string; 
      plan?: string;
      onProgress?: (progress: number) => void;
    }
  ) => {
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append(`files`, file);
    });
    
    // Plan par défaut pour éviter les erreurs backend
    formData.append('plan', options?.plan || 'default');
    if (options?.category) formData.append('category', options.category);

    if (options?.onProgress) {
      const response = await uploadWithProgress(
        apiEndpoints.documentsBatchUpload,
        formData,
        options.onProgress
      );
      return response.data;
    }

    const response = await api.post(
      apiEndpoints.documentsBatchUpload,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response.data;
  },

  // Upload vers un dossier spécifique
  uploadToFolder: async (
    file: File,
    folderId: string,
    options?: {
      category?: string;
      plan?: string;
      onProgress?: (progress: number) => void;
    }
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderId', folderId);
    
    // Plan par défaut pour éviter les erreurs backend
    formData.append('plan', options?.plan || 'default');
    if (options?.category) formData.append('category', options.category);

    if (options?.onProgress) {
      const response = await uploadWithProgress(
        apiEndpoints.documentsUploadToFolder,
        formData,
        options.onProgress
      );
      return response.data;
    }

    const response = await api.post(
      apiEndpoints.documentsUploadToFolder,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response.data;
  },
};
