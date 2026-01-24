/**
 * @fileoverview Courriers Hook
 * Hook for managing courriers with React Query
 */

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { courrierService } from "../services/courrierService";
import {
  Courrier,
  CourriersQueryParams,
  CourriersPaginationMeta,
  mapPertinanceToStatut,
  mapStatusToPriorite,
  markAsReasRequest,
} from "../types";
import { QUERY_KEYS } from "@/core/constants/index";
import { object } from "zod";
import { markAsRead } from "@/store/slices/notificationsSlice";

// ============================================
// HOOK
// ============================================

export function useCourriers(params?: CourriersQueryParams) {
  const queryClient = useQueryClient();

  // ============================================
  // QUERIES
  // ============================================

  /**
   * Get all courriers
   */
  const {
    data: courriersData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [...QUERY_KEYS.courriers, params],
    queryFn: () => courrierService.getCourriers(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  /**
   * Get recent courriers
   */
  const { data: recentCourriers, isLoading: isLoadingRecent } = useQuery({
    queryKey: ["courriers", "recent"],
    queryFn: () => courrierService.getRecentCourriers(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  /**
   * Get courriers stats
   */
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["courriers", "stats"],
    queryFn: () => courrierService.getCourriersStats(),
    staleTime: 5 * 60 * 1000,
  });

  // ============================================
  // MUTATIONS
  // ============================================

  /**
   * Update courrier status
   */
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      courrierService.updateCourrierStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });

  /**
   * Mark as processed
   */
  const markAsProcessedMutation = useMutation({
    mutationFn: (id: string) => courrierService.markAsProcessed(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });


  /**
   * Archive courrier
   */
  const archiveMutation = useMutation({
    mutationFn: (id: string) => courrierService.archiveCourrier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });

  /**
   * Delete courrier
   */
  const deleteMutation = useMutation({
    mutationFn: (id: string) => courrierService.deleteCourrier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });

  /**
   * Transfer courrier
   */
  const transferMutation = useMutation({
    mutationFn: ({
      id,
      destination,
      comment,
    }: {
      id: string;
      destination: string;
      comment?: string;
    }) => courrierService.transferCourrier(id, destination, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });

  /**
   * Reply to courrier
   */
  const replyMutation = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      courrierService.replyToCourrier(id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });

  /**
   * Toggle favorite
   */
  const toggleFavoriteMutation = useMutation({
    mutationFn: (id: string) => courrierService.toggleFavorite(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courriers"] });
    },
  });

  /**
   * Mark as read
   */
  const markAsReadMutation = useMutation({
    mutationFn: (data: markAsReasRequest) =>
      courrierService.markAsRead(data.id, data.isRead),
    onSuccess: () => {
      // Invalidate all document queries to refetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.courriers });
    },
  });

  // ============================================
  // HELPERS
  // ============================================

  /**
   * Helper pour transformer les données de l'API vers le format attendu par l'UI
   */
  const transformCourrierData = (courrier: Courrier): Courrier => {
    return {
      ...courrier,
      // Champs de compatibilité avec l'UI existante
      reference: courrier.id,
      objet: courrier.subject,
      expediteur: courrier.sender,
      destinataire: courrier.receiver?.email || "",
      status: mapPertinanceToStatut(courrier.pertinance),
      date: courrier.createdDate
        ? new Date(courrier.createdDate).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : new Date().toLocaleDateString("fr-FR"),
      dateCreation: courrier.createdDate
        ? new Date(courrier.createdDate).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : new Date().toLocaleDateString("fr-FR"),
      priorite: mapStatusToPriorite(courrier.status, courrier.pertinance),
      service: "Non assigné",
      contenu: courrier.content,
      starred: false,
      isRead: courrier.isRead ?? false, // Ajout du champ isRead avec valeur par défaut
    };
  };

  /**
   * Helper pour extraire les courriers selon la structure de réponse
   */
  const extractCourriers = (data: unknown): Courrier[] => {
    if (!data) return [];

    if (Array.isArray(data)) {
      return data.map(transformCourrierData);
    }

    if (typeof data === "object" && data !== null) {
      // Format Spring Boot: { content: [...], page, size, totalElements, ... }
      if (
        "content" in data &&
        Array.isArray((data as { content: unknown }).content)
      ) {
        return (data as { content: Courrier[] }).content.map(
          transformCourrierData
        );
      }
    }

    return [];
  };


  /**
   * Helper pour extraire les métadonnées de pagination
   */
  const extractMeta = (data: unknown): CourriersPaginationMeta => {
    const defaultMeta: CourriersPaginationMeta = {
      totalSize: 0,
      page: 0,
      size: 20,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
      totalElements: 0,
      first: false,
      last: false,
    };

    if (!data) return defaultMeta;

    if (typeof data === "object" && data !== null) {
      const paginated = data as {
        totalElements?: number;
        page?: number;
        size?: number;
        totalPages?: number;
        hasNext?: boolean;
        hasPrevious?: boolean;
        first?: boolean;
        last?: boolean;
        totalSize?: number;
      };
      return {
        totalSize: paginated.totalSize || 0,
        page: paginated.page || 0,
        size: paginated.size || 20,
        totalPages: paginated.totalPages || 1,
        hasNext: paginated.hasNext || false,
        hasPrevious: paginated.hasPrevious || false,
        totalElements: paginated.totalElements || 0,
        first: paginated.first || false,
        last: paginated.last || false,
      };
    }

    return defaultMeta;
  };

  // ============================================
  // RETURN
  // ============================================

  const courriers = extractCourriers(courriersData);
  const recent = extractCourriers(recentCourriers);

  return {
    // Data
    courriers,
    meta: extractMeta(courriersData),
    recentCourriers: recent,
    stats,

    // Loading states
    isLoading,
    isLoadingRecent,
    isLoadingStats,
    isUpdatingStatus: updateStatusMutation.isPending,
    isMarkingProcessed: markAsProcessedMutation.isPending,
    isArchiving: archiveMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isTransferring: transferMutation.isPending,
    isReplying: replyMutation.isPending,
    isTogglingFavorite: toggleFavoriteMutation.isPending,
    isMarkingAsRead: markAsReadMutation.isPending,

    // Error
    error,

    // Actions
    refetch,
    updateStatus: updateStatusMutation.mutateAsync,
    markAsProcessed: markAsProcessedMutation.mutateAsync,
    markAsRead: markAsReadMutation.mutateAsync,
    archiveCourrier: archiveMutation.mutateAsync,
    deleteCourrier: deleteMutation.mutateAsync,
    transferCourrier: transferMutation.mutateAsync,
    replyToCourrier: replyMutation.mutateAsync,
    toggleFavorite: toggleFavoriteMutation.mutateAsync,

    // Mutation states
    updateStatusError: updateStatusMutation.error,
    markAsProcessedError: markAsProcessedMutation.error,
    markAsReadError: markAsReadMutation.error,
    archiveError: archiveMutation.error,
    deleteError: deleteMutation.error,
    transferError: transferMutation.error,
    replyError: replyMutation.error,
    toggleFavoriteError: toggleFavoriteMutation.error,
  };
}

/**
 * Hook for a single courrier
 */
export function useCourrier(id: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["courriers", id],
    queryFn: () => courrierService.getCourrierById(id),
    enabled: !!id,
  });

  return {
    courrier: data,
    isLoading,
    error,
  };
}

/**
 * Hook for courriers by priority
 */
export function useCourriersByPriority(priority: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["courriers", "priority", priority],
    queryFn: () => courrierService.getCourriersByPriority(priority),
    enabled: !!priority,
  });

  return {
    courriers: data || [],
    isLoading,
    error,
  };
}

/**
 * Hook for courriers by status
 */
export function useCourriersByStatus(status: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["courriers", "status", status],
    queryFn: () => courrierService.getCourriersByStatus(status),
    enabled: !!status,
  });

  return {
    courriers: data || [],
    isLoading,
    error,
  };
}
