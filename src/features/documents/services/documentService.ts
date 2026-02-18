/**
 * @fileoverview Document Service
 * Handles all document-related API calls
 */

import { api } from '@/core/api/client';
import { API_ENDPOINTS } from '@/core/api/endpoints';
import {
  Document,
  DocumentsResponse,
  DocumentsQueryParams,
  UploadDocumentRequest,
  UploadDocumentResponse,
  UpdateDocumentRequest,
  UpdateDocumentResponse,
  CreateShareLinkRequest,
  ShareLinkResponse,
  ShareWithUsersRequest,
  ShareWithUsersResponse,
  SharedDocumentsResponse,
  SharedDocumentsFilterParams,
  DocumentDeleteResponse,
  DeletePermissionResponse,
  QuickShareDocumentRequest,
  QuickShareDocumentResponse,
} from '../types';

// ============================================
// DOCUMENT SERVICE
// ============================================

export const documentService = {
  /**
   * Get all documents with optional filters
   * Backend API format: categories=A&categories=B for arrays
   */
  async getDocuments(params?: DocumentsQueryParams): Promise<DocumentsResponse> {
    // Build URLSearchParams for proper array parameter handling
    const searchParams = new URLSearchParams();
    
    // Pagination
    if (params?.page !== undefined) searchParams.append('page', String(params.page));
    if (params?.size !== undefined) searchParams.append('size', String(params.size));
    
    // Sorting (default: createdAt DESC)
    searchParams.append('sortBy', params?.sortBy || 'createdAt');
    searchParams.append('sortDirection', params?.sortDirection || 'DESC');
    
    // fileName search
    if (params?.fileName) searchParams.append('fileName', params.fileName);
    
    // Categories (multiple values = repeated params)
    if (params?.categories && params.categories.length > 0) {
      params.categories.forEach(cat => searchParams.append('categories', cat));
    }
    
    // Extensions (multiple values = repeated params)
    if (params?.extensions && params.extensions.length > 0) {
      params.extensions.forEach(ext => searchParams.append('extensions', ext));
    }
    
    // Year
    if (params?.year) searchParams.append('year', String(params.year));
    
    // Author ID
    if (params?.authorId) searchParams.append('authorId', params.authorId);
    
    // Company ID
    if (params?.companyId) searchParams.append('companyId', params.companyId);
    
    // Roadmap IDs (multiple values = repeated params)
    if (params?.roadmapIds && params.roadmapIds.length > 0) {
      params.roadmapIds.forEach(id => searchParams.append('roadmapIds', id));
    }
    
    // Tags (multiple values = repeated params)
    if (params?.tags && params.tags.length > 0) {
      params.tags.forEach(tag => searchParams.append('tags', tag));
    }

    // Date range
    if (params?.dateFrom) searchParams.append('dateFrom', params.dateFrom);
    if (params?.dateTo) searchParams.append('dateTo', params.dateTo);

    // Plan ID
    if (params?.planId) searchParams.append('planId', params.planId);

    const response = await api.get<DocumentsResponse>(
      `${API_ENDPOINTS.documents.list}?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get a single document by ID
   */
  async getDocumentById(id: string): Promise<Document> {
    const response = await api.get<{ success: boolean; data: Document }>(
      API_ENDPOINTS.documents.byId(id)
    );
    return response.data.data;
  },

  /**
   * Upload a new document
   * Matches API: POST /NyamoroAI/api/documents/upload
   */
  async uploadDocument(data: UploadDocumentRequest): Promise<UploadDocumentResponse> {
    const formData = new FormData();
    
    // Required: file
    formData.append('file', data.file);
    
    // Optional: mimeType (auto-detected from file)
    if (data.file.type) {
      formData.append('mimeType', data.file.type);
    }
    
    // Optional: category
    if (data.category) {
      formData.append('category', data.category);
    }
    
    // Optional: description
    if (data.description) {
      formData.append('description', data.description);
    }
    
    // Optional: tags (comma-separated string)
    if (data.tags && data.tags.length > 0) {
      formData.append('tags', data.tags.join(','));
    }
    
    // Optional: isMomentFort
    //formData.append('isMomentFort', String(data.isMomentFort ?? false));
    
    // Optional: isRoutine
    //formData.append('isRoutine', String(data.isRoutine ?? true));
    
    // Optional: deadLine (ISO string format)
    if (data.deadLine) {
      formData.append('deadLine', data.deadLine.toISOString());
    }
    
    // Optional: planId
    if (data.planId) {
      formData.append('planId', data.planId);
    }
    
    // Optional: sourceType
    if (data.sourceType) {
      formData.append('sourceType', data.sourceType);
    }
    
    // Optional: useAI
    formData.append('useAI', String(data.useAI ?? false));
    formData.append('isPublicForDepartment', String(data.isPublicForDepartment ?? false));
    formData.append('isPublicForAllDepartment', String(data.isPublicForAllDepartment ?? false));

    const response = await api.post<UploadDocumentResponse>(
      API_ENDPOINTS.documents.upload,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  
  /**
   * Quick share a new document
   * Matches API: POST /NyamoroAI/api/documents/quick-share
   */
  async quickShareDocument(data: QuickShareDocumentRequest): Promise<QuickShareDocumentResponse> {
    const formData = new FormData();
    
    
    // Required: file
    data.files.forEach((file) => {
      formData.append('files', file);
    });
  
   data.recipients.forEach((recipientId) => {
        // Convertir en string et ajouter avec le nom "recipients"
        formData.append('recipients', recipientId.toString());
    });
    const response = await api.post<QuickShareDocumentResponse>(
      API_ENDPOINTS.documents.quickShare,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  /**
   * Download a document
   */
  async downloadDocument(id: string): Promise<Blob> {
    const response = await api.get<Blob>(
      API_ENDPOINTS.documents.download(id),
      {
        responseType: 'blob',
      }
    );
    return response.data;
  },

  /**
   * Delete a document
   */
  async deleteDocument(id: string): Promise<DocumentDeleteResponse>{
   const response =  await api.delete<DocumentDeleteResponse>(API_ENDPOINTS.documents.byId(id));
   return response.data;
  },

  /**
   * Update a document
   * PUT /NyamoroAI/api/documents/:id
   * @param id - Document ID
   * @param data - Fields to update (category, momentFort, isRoutine, deadLine, description, active)
   */
  async updateDocument(id: string, data: UpdateDocumentRequest): Promise<UpdateDocumentResponse> {
    const response = await api.put<UpdateDocumentResponse>(
      API_ENDPOINTS.documents.byId(id),
      data
    );
    return response.data;
  },

  /**
   * Search documents
   */
  async searchDocuments(query: string): Promise<DocumentsResponse> {
    const response = await api.get<DocumentsResponse>(
      API_ENDPOINTS.documents.list,
      { params: { name: query } }
    );
    return response.data;
  },

  /**
   * Get recent documents
   */
  async getRecentDocuments(limit = 10): Promise<DocumentsResponse> {
    const response = await api.get<DocumentsResponse>(
      API_ENDPOINTS.documents.recent,
      { params: { limit } }
    );
    return response.data;
  },

  /**
   * Get favorite documents
   */
  async getFavoriteDocuments(): Promise<DocumentsResponse> {
    const response = await api.get<DocumentsResponse>(
      API_ENDPOINTS.documents.favorites
    );
    return response.data;
  },

  /**
   * Toggle favorite status
   */
  async toggleFavorite(id: string): Promise<void> {
    await api.post(`${API_ENDPOINTS.documents.byId(id)}/favorite`);
  },

  /**
   * Move document to trash
   */
  async moveToTrash(id: string): Promise<void> {
    await api.post(`${API_ENDPOINTS.documents.byId(id)}/trash`);
  },

  /**
   * Restore document from trash
   */
  async restoreFromTrash(id: string): Promise<void> {
    await api.post(`${API_ENDPOINTS.documents.byId(id)}/restore`);
  },

  /**
   * Create a public share link for a document
   * @param id - Document ID
   * @param data - Optional expiration date
   * @returns ShareLinkResponse with publicUrl, shareId, etc.
   */
  async createShareLink(id: string, data?: CreateShareLinkRequest): Promise<ShareLinkResponse> {
    const response = await api.post<ShareLinkResponse>(
      API_ENDPOINTS.documents.shareLink(id),
      { expiresAt: data?.expiresAt ?? null }
    );
    return response.data;
  },

  /**
   * Share a document with specific users
   * POST /NyamoroAI/api/documents/share
   * @param data - ShareWithUsersRequest containing documentId, userIds, permissionLevel, message
   * @returns ShareWithUsersResponse
   */
  async shareWithUsers(data: ShareWithUsersRequest): Promise<ShareWithUsersResponse> {
    const response = await api.post<ShareWithUsersResponse>(
      API_ENDPOINTS.documents.share,
      data
    );
    return response.data;
  },

  /**
   * Get documents shared with the current user
   * @returns SharedDocumentsResponse with list of shared documents
   */
  async getSharedDocuments(params?: SharedDocumentsFilterParams): Promise<SharedDocumentsResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page !== undefined) searchParams.append('page', String(params.page));
    if (params?.size !== undefined) searchParams.append('size', String(params.size));
    if (params?.fileName) searchParams.append('fileName', params.fileName);
    if (params?.categories && params.categories.length > 0) {
      params.categories.forEach(cat => searchParams.append('categories', cat));
    }
    if (params?.extensions && params.extensions.length > 0) {
      params.extensions.forEach(ext => searchParams.append('extensions', ext));
    }
    if (params?.year) searchParams.append('year', String(params.year));
    if (params?.tags && params.tags.length > 0) {
      params.tags.forEach(tag => searchParams.append('tags', tag));
    }
    if (params?.dateFrom) searchParams.append('dateFrom', params.dateFrom);
    if (params?.dateTo) searchParams.append('dateTo', params.dateTo);
    if (params?.planId) searchParams.append('planId', params.planId);

    const query = searchParams.toString();
    const url = query
      ? `${API_ENDPOINTS.documents.shared}?${query}`
      : API_ENDPOINTS.documents.shared;
    const response = await api.get<SharedDocumentsResponse>(url);
    return response.data;
  },

  /**
   * Delete a document permission
   * DELETE /NyamoroAI/api/documents/permissions/:permissionId
   * @param permissionId - Permission ID to delete
   */
  async deletePermission(permissionId: string): Promise<DeletePermissionResponse> {
    const response = await api.delete<DeletePermissionResponse>(
      API_ENDPOINTS.documents.permissions(permissionId)
    );
    return response.data;
  },

  /**
   * Mark as seen document
   * @param id - Document ID to mark as seen
  */
  async markAsSeen(id: string): Promise<boolean> {
    await api.patch<boolean>(API_ENDPOINTS.documents.markAsSeen(id));
    return true;
  },

  /**
   * Mark as read document
   * @param id - Document ID to mark as read 
  */
  async markAsRead(id: string): Promise<boolean> {
    await api.patch<boolean>(API_ENDPOINTS.documents.markAsRead(id));
    return true;
  },

};

export default documentService;
