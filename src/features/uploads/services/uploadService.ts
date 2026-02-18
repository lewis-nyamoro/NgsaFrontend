import { api, API_ENDPOINTS } from '@/core/api';
import type {
  UploadSingleRequest,
  UploadMultiRequest,
  UploadMultiResponse,
  UploadBatchTracking,
  BatchDocument,
  UploadDocumentResponse,
  BatchHistoryResponse,
} from '../types';
import type { Document } from '@/types/document';

const normalizeBatchIdRaw = (batchId: string) => {
  const normalized = String(batchId ?? '').trim().replace(/^\/+|\/+$/g, '');
  if (!normalized) {
    throw new Error('batchId manquant: impossible de récupérer le status du batch');
  }
  return normalized;
};

const parsePossiblyJsonString = <T>(value: any): T => {
  if (typeof value !== 'string') return value as T;
  const trimmed = value.trim();
  if (!trimmed) return value as any;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return value as any;
  }
};

export const uploadService = {
  async uploadSingle(data: UploadSingleRequest): Promise<UploadDocumentResponse> {
    const formData = new FormData();

    formData.append('file', data.file);

    if (data.category) formData.append('category', data.category);
    if (typeof data.isMomentFort === 'boolean') formData.append('isMomentFort', String(data.isMomentFort));
    if (data.deadLine) formData.append('deadLine', data.deadLine);
    if (typeof data.isRoutine === 'boolean') formData.append('isRoutine', String(data.isRoutine));
    if (data.planId) formData.append('planId', data.planId);

    formData.append('useAI', String(data.useAI ?? false));
    formData.append('sourceType', data.sourceType);

    if (data.summary) formData.append('summary', data.summary);
    if (data.pertinence) formData.append('pertinence', data.pertinence);
    if (data.departmentId) formData.append('departmentId', data.departmentId);

    const response = await api.post<UploadDocumentResponse>(API_ENDPOINTS.documents.upload, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  async uploadMulti(data: UploadMultiRequest): Promise<UploadMultiResponse> {
    const formData = new FormData();

    data.files.forEach((file) => {
      formData.append('files', file);
    });

    formData.append('sourceType', data.sourceType);
    if (data.planId) formData.append('planId', data.planId);
    if (data.departmentId) formData.append('departmentId', data.departmentId);

    formData.append('isPublicForDepartment', String(data.isPublicForDepartment ?? false));
    formData.append('isPublicForAllDepartment', String(data.isPublicForAllDepartment ?? false));

    const response = await api.post<UploadMultiResponse>(API_ENDPOINTS.documents.uploadMulti, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  async getBatchStatus(batchId: string): Promise<UploadBatchTracking> {
    const rawBatchId = normalizeBatchIdRaw(batchId);
    const safeBatchId = encodeURIComponent(rawBatchId);
    const response = await api.get<any>(API_ENDPOINTS.uploads.batchStatus(safeBatchId));

    const parsed = parsePossiblyJsonString<UploadBatchTracking>(response.data);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        ...(parsed as any),
        batchId: (parsed as any).batchId || rawBatchId,
      } as UploadBatchTracking;
    }

    throw new Error('Réponse batchStatus invalide: objet JSON attendu');
  },

  async getBatchDocuments(batchId: string): Promise<BatchDocument[]> {
    const rawBatchId = normalizeBatchIdRaw(batchId);
    const safeBatchId = encodeURIComponent(rawBatchId);
    const response = await api.get<any>(API_ENDPOINTS.uploads.batchDocuments(safeBatchId));

    const parsed = parsePossiblyJsonString<BatchDocument[]>(response.data);
    if (Array.isArray(parsed)) return parsed;

    throw new Error('Réponse batchDocuments invalide: tableau attendu');
  },

  async getBatchHistory(page: number = 0, size: number = 20): Promise<BatchHistoryResponse> {
    const response = await api.get<BatchHistoryResponse>(API_ENDPOINTS.uploads.history(), {
      params: { page, size },
    });
    return response.data;
  },
};
