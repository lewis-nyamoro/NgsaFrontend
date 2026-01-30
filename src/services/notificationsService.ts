/**
 * @fileoverview Service de gestion des notifications
 * 
 * Ce service encapsule toutes les interactions avec l'API Notifications.
 * Il fournit des méthodes typées pour chaque endpoint, avec gestion
 * des erreurs et transformation des données.
 * 
 * @module services/notificationsService
 * @version 2.0.0
 * 
 * @example
 * // Récupérer les notifications non lues
 * const { data } = await notificationsService.getUnread({ page: 0, size: 20 });
 * 
 * @example
 * // Marquer une notification comme lue
 * await notificationsService.markAsRead('notification-uuid');
 */

import api from './api';
import { apiEndpoints } from '@/lib/config';
import type {
  NotificationListParams,
  NotificationListResponse,
  UnreadNotificationsResponse,
  UnreadCountResponse,
  MarkReadResponse,
  MarkAllReadResponse,
  NotificationDetailResponse,
  CreateNotificationParams,
  CreateNotificationResponse,
  DeleteNotificationResponse,
  Notification,
} from '@/lib/notifications/types';

// =============================================================================
// TYPES INTERNES
// =============================================================================

/**
 * Options de pagination pour les requêtes utilisateur
 */
interface UserNotificationsParams {
  page?: number;
  size?: number;
}

// =============================================================================
// SERVICE PRINCIPAL
// =============================================================================

/**
 * Service de gestion des notifications
 * 
 * Fournit une interface complète pour interagir avec l'API Notifications:
 * - Lecture et listing des notifications
 * - Gestion des statuts (lu/non-lu)
 * - Création et suppression
 * - Compteurs et statistiques
 */
export const notificationsService = {
  // ===========================================================================
  // LECTURE (GET)
  // ===========================================================================

  /**
   * Récupère la liste paginée de toutes les notifications
   * 
   * @param params - Paramètres de pagination et filtrage
   * @returns Liste paginée des notifications
   * 
   * @example
   * const response = await notificationsService.getList({
   *   page: 0,
   *   size: 20,
   *   channel: 'internal',
   * });
   * console.log(response.data.notifications);
   */
  getList: async (params?: NotificationListParams): Promise<NotificationListResponse> => {
    const response = await api.get<NotificationListResponse>(
      apiEndpoints.notifications, 
      { params }
    );
    return response.data;
  },

  /**
   * Récupère les notifications non lues de l'utilisateur connecté
   * 
   * @param params - Paramètres de pagination
   * @returns Liste paginée des notifications non lues
   * 
   * @example
   * const { data } = await notificationsService.getUnread({ page: 0, size: 20 });
   * console.log(`${data.count} notifications non lues sur ${data.total}`);
   */
  getUnread: async (params?: Pick<NotificationListParams, 'page' | 'size'>): Promise<UnreadNotificationsResponse> => {
    const response = await api.get<UnreadNotificationsResponse>(
      apiEndpoints.notificationsUnread,
      { params }
    );
    return response.data;
  },

  /**
   * Récupère le nombre de notifications non lues
   * Endpoint léger optimisé pour le badge de notification
   * 
   * @returns Compteur de notifications non lues
   * 
   * @example
   * const { data } = await notificationsService.getUnreadCount();
   * setBadgeCount(data.count);
   */
  getUnreadCount: async (): Promise<UnreadCountResponse> => {
    const response = await api.get<UnreadCountResponse>(
      apiEndpoints.notificationsUnreadCount
    );
    return response.data;
  },

  /**
   * Récupère une notification par son identifiant
   * 
   * @param id - UUID de la notification
   * @returns Détails complets de la notification
   * @throws {AxiosError} Si la notification n'existe pas (404)
   * 
   * @example
   * try {
   *   const { data } = await notificationsService.getById('uuid-123');
   *   console.log(data.title, data.message);
   * } catch (error) {
   *   console.error('Notification introuvable');
   * }
   */
  getById: async (id: string): Promise<NotificationDetailResponse> => {
    const response = await api.get<NotificationDetailResponse>(
      apiEndpoints.notificationsById(id)
    );
    return response.data;
  },

  /**
   * Récupère les notifications d'un utilisateur spécifique
   * Nécessite les droits administrateur
   * 
   * @param userId - ID de l'utilisateur cible
   * @param params - Paramètres de pagination
   * @returns Liste paginée des notifications de l'utilisateur
   * 
   * @example
   * const response = await notificationsService.getByUser('user-123', { page: 0 });
   */
  getByUser: async (
    userId: string, 
    params?: UserNotificationsParams
  ): Promise<NotificationListResponse> => {
    const response = await api.get<NotificationListResponse>(
      apiEndpoints.notificationsByUser(userId),
      { params }
    );
    return response.data;
  },

  // ===========================================================================
  // ACTIONS (PUT)
  // ===========================================================================

  /**
   * Marque une notification spécifique comme lue
   * Met à jour le statut 'read' à true côté serveur
   * 
   * @param id - UUID de la notification à marquer
   * @returns Confirmation de l'action
   * 
   * @example
   * await notificationsService.markAsRead('notification-uuid');
   * dispatch(markAsReadAction('notification-uuid'));
   */
  markAsRead: async (id: string): Promise<MarkReadResponse> => {
    const response = await api.put<MarkReadResponse>(
      apiEndpoints.notificationsMarkRead(id)
    );
    return response.data;
  },

  /**
   * Marque plusieurs notifications comme lues en une seule requête
   * Optimisé pour les actions groupées
   * 
   * @param ids - Tableau d'UUIDs de notifications
   * @returns Confirmation avec le nombre marqué
   * 
   * @example
   * const selectedIds = ['uuid-1', 'uuid-2', 'uuid-3'];
   * await notificationsService.markMultipleAsRead(selectedIds);
   */
  markMultipleAsRead: async (ids: string[]): Promise<MarkAllReadResponse> => {
    // Appels parallèles pour chaque notification
    const results = await Promise.allSettled(
      ids.map(id => api.put<MarkReadResponse>(apiEndpoints.notificationsMarkRead(id)))
    );
    
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    
    return {
      success: successCount > 0,
      message: `${successCount} notification(s) marquée(s) comme lue(s)`,
      data: { markedCount: successCount },
    };
  },

  /**
   * Marque toutes les notifications de l'utilisateur comme lues
   * Action globale de "tout effacer"
   * 
   * @returns Confirmation avec le nombre total marqué
   * 
   * @example
   * const { data } = await notificationsService.markAllAsRead();
   * console.log(`${data.markedCount} notifications marquées comme lues`);
   */
  markAllAsRead: async (): Promise<MarkAllReadResponse> => {
    const response = await api.put<MarkAllReadResponse>(
      apiEndpoints.notificationsReadAll
    );
    return response.data;
  },

  // ===========================================================================
  // CRÉATION (POST)
  // ===========================================================================

  /**
   * Crée une nouvelle notification
   * Généralement utilisé pour les notifications système ou administratives
   * 
   * @param params - Paramètres de la notification à créer
   * @returns Notification créée avec son ID
   * 
   * @example
   * const newNotif = await notificationsService.create({
   *   channel: 'internal',
   *   title: 'Bienvenue !',
   *   message: 'Votre compte a été créé avec succès',
   *   type: 'success',
   *   category: 'system',
   *   userId: 'target-user-id',
   * });
   */
  create: async (params: CreateNotificationParams): Promise<CreateNotificationResponse> => {
    const response = await api.post<CreateNotificationResponse>(
      apiEndpoints.notificationsCreate,
      null,
      { params } // Envoi en query params selon la spec API
    );
    return response.data;
  },

  // ===========================================================================
  // SUPPRESSION (DELETE)
  // ===========================================================================

  /**
   * Supprime définitivement une notification
   * Action irréversible - utiliser avec précaution
   * 
   * @param id - UUID de la notification à supprimer
   * @returns Confirmation de suppression
   * @throws {AxiosError} Si la notification n'existe pas (404)
   * 
   * @example
   * await notificationsService.delete('notification-uuid');
   * dispatch(removeNotificationAction('notification-uuid'));
   */
  delete: async (id: string): Promise<DeleteNotificationResponse> => {
    const response = await api.delete<DeleteNotificationResponse>(
      apiEndpoints.notificationsById(id)
    );
    return response.data;
  },

  /**
   * Supprime plusieurs notifications en une seule action
   * Utilise des appels parallèles pour la performance
   * 
   * @param ids - Tableau d'UUIDs de notifications à supprimer
   * @returns Résumé des suppressions (succès/échecs)
   * 
   * @example
   * const result = await notificationsService.deleteMultiple(['uuid-1', 'uuid-2']);
   * console.log(`${result.successCount} supprimée(s), ${result.failedCount} échec(s)`);
   */
  deleteMultiple: async (ids: string[]): Promise<{
    success: boolean;
    successCount: number;
    failedCount: number;
    failedIds: string[];
  }> => {
    const results = await Promise.allSettled(
      ids.map(id => api.delete(apiEndpoints.notificationsById(id)))
    );
    
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    const failedIds = ids.filter((_, index) => results[index].status === 'rejected');
    
    return {
      success: successCount === ids.length,
      successCount,
      failedCount: ids.length - successCount,
      failedIds,
    };
  },

  // ===========================================================================
  // UTILITAIRES
  // ===========================================================================

  /**
   * Récupère l'URL de souscription SSE avec le token
   * Utilisé par le SSEClient pour établir la connexion temps réel
   * 
   * @param token - JWT token d'authentification
   * @returns URL complète de souscription SSE
   * 
   * @example
   * const sseUrl = notificationsService.getSSESubscribeUrl(authToken);
   * const eventSource = new EventSource(sseUrl);
   */
  getSSESubscribeUrl: (token: string): string => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/NyamoroAI/api';
    return `${baseUrl}${apiEndpoints.notificationsSubscribe}?token=${encodeURIComponent(token)}`;
  },

  /**
   * Transforme une notification SSE en format standard
   * Normalise les données pour compatibilité avec le store
   * 
   * @param sseNotification - Notification reçue via SSE
   * @returns Notification au format standard
   */
  normalizeSSENotification: (sseNotification: Partial<Notification>): Notification => {
    return {
      id: sseNotification.id || `sse-${Date.now()}`,
      companyId: sseNotification.companyId || '',
      userId: sseNotification.userId || '',
      teamId: sseNotification.teamId || null,
      channel: sseNotification.channel || 'internal',
      title: sseNotification.title || 'Notification',
      message: sseNotification.message || '',
      type: sseNotification.type || 'info',
      category: sseNotification.category || 'system',
      status: sseNotification.status || 'SENT',
      read: sseNotification.read ?? false,
      sentDate: sseNotification.sentDate || new Date().toISOString(),
      createdAt: sseNotification.createdAt || new Date().toISOString(),
      actionId: sseNotification.actionId || null,
      departmentId: sseNotification.departmentId || null,
      departmentName: sseNotification.departmentName || null,
      data: sseNotification.data,
    };
  },
};

// =============================================================================
// EXPORT PAR DÉFAUT
// =============================================================================

export default notificationsService;
