/**
 * @fileoverview Documents Hook
 * Hook for managing documents with React Query
 */

"use client";

import { useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentService } from "../services/documentService";
import {
  Document,
  DocumentsQueryParams,
  PaginationMeta,
  UploadDocumentRequest,
  CreateShareLinkRequest,
  ShareLinkResponse,
  ShareWithUsersRequest,
  ShareWithUsersResponse,
  SharedDocumentsResponse,
  SharedDocumentsFilterParams,
  QuickShareDocumentRequest,
} from "../types";
import { QUERY_KEYS } from "@/core/constants";
import { useAppDispatch } from "@/store/hooks";
import {
  setUserSharedDocuments,
  setUserSharedError,
  setUserSharedLoading,
} from "@/store/slices/sharedDocumentsSlice";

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
    queryKey: [...QUERY_KEYS.documentsList, params],
    queryFn: () => documentService.getDocuments(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2, // Retry 2 fois en cas d'échec
    retryDelay: 1000, // Attendre 1s entre les retries
    refetchOnWindowFocus: false, // Éviter les refetch au focus
    refetchOnMount: "always",
  });

  /**
   * Get recent documents
   * DISABLED: L'endpoint /recent n'existe pas sur le backend (404)
   * Les documents récents sont calculés côté client à partir de la liste principale
   */
  const { data: recentDocuments, isLoading: isLoadingRecent } = useQuery({
    queryKey: [...QUERY_KEYS.documentsRecent],
    queryFn: () => documentService.getRecentDocuments(),
    staleTime: 2 * 60 * 1000,
    enabled: false, // Désactivé - endpoint non disponible
  });

  /**
   * Get favorite documents
   * DISABLED: L'endpoint /favorites n'existe pas sur le backend (404)
   * Les favoris sont calculés côté client à partir de la liste principale
   */
  const { data: favoriteDocuments, isLoading: isLoadingFavorites } = useQuery({
    queryKey: [...QUERY_KEYS.documentsFavorites],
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
    mutationFn: (data: UploadDocumentRequest) =>
      documentService.uploadDocument(data),
    onSuccess: () => {
      // Invalidate all document queries to refetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsList });
    },
  });

  /**
   * Quick-share document
   */
  const quickShareMutation = useMutation({
    mutationFn: (data: QuickShareDocumentRequest) =>
      documentService.quickShareDocument(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsShared });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsTeamShared });
    },
  });

  /**
   * Delete document
   */
  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentService.deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsList });
    },
  });

  /**
   * Toggle favorite
   */
  const toggleFavoriteMutation = useMutation({
    mutationFn: (id: string) => documentService.toggleFavorite(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsList });
    },
  });

  /**
   * Move to trash
   */
  const moveToTrashMutation = useMutation({
    mutationFn: (id: string) => documentService.moveToTrash(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsList });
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
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading document:", error);
      throw error;
    }
  };

  /**
   * Mark document as seen (mutation avec mise à jour optimiste)
   */
  const markAsSeenMutation = useMutation({
    mutationFn: (id: string) => documentService.markAsSeen(id),
    onMutate: async (id: string) => {
      // Annuler les requêtes en cours pour éviter les conflits
      await queryClient.cancelQueries({
        queryKey: [...QUERY_KEYS.documentsList, params],
      });

      // Sauvegarder l'état précédent pour rollback en cas d'erreur
      const previousData = queryClient.getQueryData([
        ...QUERY_KEYS.documentsList,
        params,
      ]);

      // Mise à jour optimiste du cache
      queryClient.setQueryData(
        [...QUERY_KEYS.documentsList, params],
        (old: any) => {
          if (!old) return old;

          // Si c'est un tableau de documents
          if (Array.isArray(old)) {
            return old.map((doc: Document) =>
              doc.id === id ? { ...doc, isNew: false, isRead: true } : doc,
            );
          }

          // Si c'est une réponse paginée avec content
          if (old.content && Array.isArray(old.content)) {
            return {
              ...old,
              content: old.content.map((doc: Document) =>
                doc.id === id ? { ...doc, isNew: false, isRead: true } : doc,
              ),
            };
          }

          return old;
        },
      );

      return { previousData };
    },
    onError: (err, id, context: any) => {
      // Rollback en cas d'erreur
      if (context?.previousData) {
        queryClient.setQueryData(
          [...QUERY_KEYS.documentsList, params],
          context.previousData,
        );
      }
      console.error("error on markAsSeen", err);
    },
    onSettled: () => {
      // Refetch pour s'assurer que les données sont à jour
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.documentsList, params],
      });
    },
  });

  /**
   * Mark document as read (mutation avec mise à jour optimiste)
   */
  const markDocumentAsReadMutation = useMutation({
    mutationFn: (id: string) => documentService.markAsRead(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({
        queryKey: [...QUERY_KEYS.documentsList, params],
      });
      const previousData = queryClient.getQueryData([
        ...QUERY_KEYS.documentsList,
        params,
      ]);

      queryClient.setQueryData(
        [...QUERY_KEYS.documentsList, params],
        (old: any) => {
          if (!old) return old;

          if (Array.isArray(old)) {
            return old.map((doc: Document) =>
              doc.id === id ? { ...doc, isNew: false, isRead: true } : doc,
            );
          }

          if (old.content && Array.isArray(old.content)) {
            return {
              ...old,
              content: old.content.map((doc: Document) =>
                doc.id === id ? { ...doc, isNew: false, isRead: true } : doc,
              ),
            };
          }

          return old;
        },
      );

      return { previousData };
    },
    onError: (err, id, context: any) => {
      if (context?.previousData) {
        queryClient.setQueryData(
          [...QUERY_KEYS.documentsList, params],
          context.previousData,
        );
      }
      console.error("error on markDocumentAsRead", err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.documentsList, params],
      });
    },
  });

  // ============================================
  // RETURN
  // ============================================

  // Helper pour extraire les documents selon la structure de réponse
  const extractDocuments = (data: unknown): Document[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === "object" && data !== null) {
      // Format Spring Boot: { content: [...], page, size, totalElements, ... }
      if (
        "content" in data &&
        Array.isArray((data as { content: unknown }).content)
      ) {
        return (data as { content: Document[] }).content;
      }
      // Format alternatif: { data: [...] }
      if ("data" in data && Array.isArray((data as { data: unknown }).data)) {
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

    if (typeof data === "object" && data !== null && "totalElements" in data) {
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
    markAsSeen: markAsSeenMutation.mutateAsync,
    markDocumentAsRead: markDocumentAsReadMutation.mutateAsync,

    // Mutation states
    uploadError: uploadMutation.error,
    deleteError: deleteMutation.error,
    isCreatingShareLink: createShareLinkMutation.isPending,
    shareLinkData: createShareLinkMutation.data as
      | ShareLinkResponse
      | undefined,
    isSharingWithUsers: shareWithUsersMutation.isPending,
    shareWithUsersData: shareWithUsersMutation.data as
      | ShareWithUsersResponse
      | undefined,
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
  return useSharedDocumentsPaginated({});
}

export function useSharedDocumentsPaginated(params: SharedDocumentsFilterParams) {
  const dispatch = useAppDispatch();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [...QUERY_KEYS.documentsShared, params],
    queryFn: () => documentService.getSharedDocuments(params),
  });

  const documents: Document[] = useMemo(() => {
    return (data?.documents || []).map((d) => {
      const isRead = typeof d.isRead === "boolean" ? d.isRead : false;
      const isNew = typeof d.isNew === "boolean" ? d.isNew : !isRead;
      return { ...d, isRead, isNew };
    });
  }, [data]);

  const pagination: PaginationMeta = useMemo(() => {
    const page = data?.page ?? params.page ?? 0;
    const size = data?.size ?? params.size ?? documents.length;
    const totalPages = data?.totalPages ?? 1;
    const total = data?.total ?? data?.count ?? documents.length;

    return {
      total,
      page,
      limit: size,
      totalPages,
      hasNext: page + 1 < totalPages,
      hasPrevious: page > 0,
    };
  }, [data, params.page, params.size, documents.length]);

  useEffect(() => {
    dispatch(setUserSharedLoading(isLoading));
  }, [dispatch, isLoading]);

  useEffect(() => {
    dispatch(setUserSharedError(error ? (error as any).message ?? String(error) : null));
  }, [dispatch, error]);

  useEffect(() => {
    if (!data) return;

    dispatch(
      setUserSharedDocuments({
        documents,
        meta: pagination,
        unreadCountUserDocument:
          (data as any)?.unreadCountUserDocument ?? (data as any)?.unreadCount ?? 0,
      }),
    );
  }, [dispatch, data, documents, pagination]);

  return {
    count: data?.count || 0,
    documents,
    message: data?.message,
    page: data?.page,
    size: data?.size,
    success: data?.success,
    total: data?.total,
    totalPages: data?.totalPages,
    unreadCountUserDocument: (data as any)?.unreadCount ?? (data as any)?.unreadCountUserDocument,
    userId: data?.userId,
    pagination,
    isLoading,
    error,
    refetch,
  };
}
