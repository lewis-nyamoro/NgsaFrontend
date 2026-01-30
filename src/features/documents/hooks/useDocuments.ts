/**
 * @fileoverview Documents Hook
 * Hook for managing documents with React Query
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentService } from '../services/documentService';
import { Document, DocumentsQueryParams, PaginationMeta, UploadDocumentRequest, CreateShareLinkRequest, ShareLinkResponse, ShareWithUsersRequest, ShareWithUsersResponse, SharedDocumentsResponse, QuickShareDocumentRequest } from '../types';
import { QUERY_KEYS } from '@/core/constants';

// ============================================
// HOOK
// ============================================

export function useDocuments(params?: DocumentsQueryParams) {
  const queryClient = useQueryClient();

  // ============================================
  // QUERIES
  // ============================================

  /**
   * Get all documents
   */
  const {
    data: documentsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [...QUERY_KEYS.documents, params],
    queryFn: () => documentService.getDocuments(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2, // Retry 2 fois en cas d'échec
    retryDelay: 1000, // Attendre 1s entre les retries
    refetchOnWindowFocus: false, // Éviter les refetch au focus
  });

  /**
   * Get recent documents
   * DISABLED: L'endpoint /recent n'existe pas sur le backend (404)
   * Les documents récents sont calculés côté client à partir de la liste principale
   */
  const {
    data: recentDocuments,
    isLoading: isLoadingRecent,
  } = useQuery({
    queryKey: [...QUERY_KEYS.documents, 'recent'],
    queryFn: () => documentService.getRecentDocuments(),
    staleTime: 2 * 60 * 1000,
    enabled: false, // Désactivé - endpoint non disponible
  });

  /**
   * Get favorite documents
   * DISABLED: L'endpoint /favorites n'existe pas sur le backend (404)
   * Les favoris sont calculés côté client à partir de la liste principale
   */
  const {
    data: favoriteDocuments,
    isLoading: isLoadingFavorites,
  } = useQuery({
    queryKey: [...QUERY_KEYS.documents, 'favorites'],
    queryFn: () => documentService.getFavoriteDocuments(),
    staleTime: 5 * 60 * 1000,
    enabled: false, // Désactivé - endpoint non disponible
  });

  // ============================================
  // MUTATIONS
  // ============================================

  /**
   * Upload document
   */
  const uploadMutation = useMutation({
    mutationFn: (data: UploadDocumentRequest) => documentService.uploadDocument(data),
    onSuccess: () => {
      // Invalidate all document queries to refetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents });
    },
  });

  
  /**
   * Quick-share document
   */
  const quickShareMutation = useMutation({
    mutationFn: (data: QuickShareDocumentRequest) => documentService.quickShareDocument(data),
    onSuccess: () => {
      // Invalidate all document queries to refetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents });
    },
  });

  /**
   * Delete document
   */
  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentService.deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents });
    },
  });

  /**
   * Toggle favorite
   */
  const toggleFavoriteMutation = useMutation({
    mutationFn: (id: string) => documentService.toggleFavorite(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents });
    },
  });

  /**
   * Move to trash
   */
  const moveToTrashMutation = useMutation({
    mutationFn: (id: string) => documentService.moveToTrash(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents });
    },
  });

  /**
   * Create share link
   */
  const createShareLinkMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data?: CreateShareLinkRequest }) => 
      documentService.createShareLink(id, data),
  });

  /**
   * Share with users
   */
  const shareWithUsersMutation = useMutation({
    mutationFn: (data: ShareWithUsersRequest) => 
      documentService.shareWithUsers(data),
  });

  /**
   * Download document
   */
  const downloadDocument = async (id: string, filename: string) => {
    try {
      const blob = await documentService.downloadDocument(id);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      throw error;
    }
  };

  // ============================================
  // RETURN
  // ============================================

  // Helper pour extraire les documents selon la structure de réponse
  const extractDocuments = (data: unknown): Document[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'object' && data !== null) {
      // Format Spring Boot: { content: [...], page, size, totalElements, ... }
      if ('content' in data && Array.isArray((data as { content: unknown }).content)) {
        return (data as { content: Document[] }).content;
      }
      // Format alternatif: { data: [...] }
      if ('data' in data && Array.isArray((data as { data: unknown }).data)) {
        return (data as { data: Document[] }).data;
      }
    }
    return [];
  };

  // Helper pour extraire les métadonnées de pagination
  const extractMeta = (data: unknown): PaginationMeta => {
    const defaultMeta: PaginationMeta = {
      total: 0,
      page: 0,
      limit: 20,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    };

    if (!data) return defaultMeta;
    
    if (Array.isArray(data)) {
      return { ...defaultMeta, total: data.length };
    }
    
    if (typeof data === 'object' && data !== null && 'totalElements' in data) {
      const paginated = data as { 
        totalElements?: number; 
        page?: number; 
        size?: number; 
        totalPages?: number;
        hasNext?: boolean;
        hasPrevious?: boolean;
      };
      return {
        total: paginated.totalElements || 0,
        page: paginated.page || 0,
        limit: paginated.size || 20,
        totalPages: paginated.totalPages || 1,
        hasNext: paginated.hasNext || false,
        hasPrevious: paginated.hasPrevious || false,
      };
    }
    
    return defaultMeta;
  };

  const documents = extractDocuments(documentsData);
  const recent = extractDocuments(recentDocuments);
  const favorites = extractDocuments(favoriteDocuments);

  return {
    // Data
    documents,
    meta: extractMeta(documentsData),
    recentDocuments: recent,
    favoriteDocuments: favorites,

    // Loading states
    isLoading,
    isLoadingRecent,
    isLoadingFavorites,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Error
    error,

    // Actions
    refetch,
    uploadDocument: uploadMutation.mutateAsync,
    quickShareDocument: quickShareMutation.mutateAsync,
    deleteDocument: deleteMutation.mutateAsync,
    toggleFavorite: toggleFavoriteMutation.mutateAsync,
    moveToTrash: moveToTrashMutation.mutateAsync,
    downloadDocument,
    createShareLink: createShareLinkMutation.mutateAsync,
    shareWithUsers: shareWithUsersMutation.mutateAsync,

    // Mutation states
    uploadError: uploadMutation.error,
    deleteError: deleteMutation.error,
    isCreatingShareLink: createShareLinkMutation.isPending,
    shareLinkData: createShareLinkMutation.data as ShareLinkResponse | undefined,
    isSharingWithUsers: shareWithUsersMutation.isPending,
    shareWithUsersData: shareWithUsersMutation.data as ShareWithUsersResponse | undefined,
  };
}

/**
 * Hook for a single document
 */
export function useDocument(id: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: [...QUERY_KEYS.documents, id],
    queryFn: () => documentService.getDocumentById(id),
    enabled: !!id,
  });

  return {
    document: data,
    isLoading,
    error,
  };
}

/**
 * Hook for documents shared with current user
 */
export function useSharedDocuments() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [...QUERY_KEYS.documents, 'shared'],
    queryFn: () => documentService.getSharedDocuments(),
  });

  return {
    documents: data?.documents || [],
    count: data?.count || 0,
    userId: data?.userId,
    isLoading,
    error,
    refetch,
  };
}
