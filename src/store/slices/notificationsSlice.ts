/**
 * @fileoverview Redux Slice pour la gestion des notifications
 * 
 * Ce slice gère l'état global des notifications dans l'application:
 * - Cache des notifications chargées
 * - État de pagination pour l'infinite scroll
 * - Compteur de notifications non lues
 * - États de chargement
 * 
 * @module store/slices/notificationsSlice
 * @version 2.0.0
 * 
 * Architecture:
 * ```
 * NotificationContext (SSE)
 *         ↓ dispatch
 *    notificationsSlice (Store Redux)
 *         ↑ useSelector
 * NotificationPanel (UI)
 * ```
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Notification, NotificationStatus } from '@/lib/notifications/types';

// =============================================================================
// TYPES D'ÉTAT
// =============================================================================

/**
 * Information de pagination pour l'infinite scroll
 */
interface PaginationInfo {
  /** Nombre total de notifications */
  total: number;
  /** Nombre total de pages */
  totalPages: number;
  /** Page actuelle (0-indexed) */
  currentPage: number;
  /** Taille de page */
  size: number;
  /** Indicateur s'il reste des pages à charger */
  hasMore: boolean;
}

/**
 * État global des notifications
 */
interface NotificationsState {
  /** Liste des notifications en cache */
  notifications: Notification[];
  /** Compteur de notifications non lues (pour le badge) */
  unreadCount: number;
  /** Chargement initial en cours */
  isLoading: boolean;
  /** Chargement de page supplémentaire en cours */
  isLoadingMore: boolean;
  /** Informations de pagination */
  pagination: PaginationInfo;
  /** Timestamp du dernier fetch (pour cache) */
  lastFetchedAt: number | null;
  /** Le store a été initialisé au moins une fois */
  isInitialized: boolean;
  /** Erreur éventuelle */
  error: string | null;
}

/**
 * État initial du store notifications
 */
const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isLoadingMore: false,
  pagination: {
    total: 0,
    totalPages: 0,
    currentPage: 0,
    size: 15,
    hasMore: true,
  },
  lastFetchedAt: null,
  isInitialized: false,
  error: null,
};

// =============================================================================
// UTILITAIRES DE TRI
// =============================================================================

/**
 * Trie les notifications : non-lues en haut, lues en bas
 * Au sein de chaque groupe, tri par date décroissante (plus récentes en premier)
 */
const sortNotifications = (notifications: Notification[]): Notification[] => {
  return [...notifications].sort((a, b) => {
    // D'abord par statut de lecture (non-lues en premier)
    if (a.read !== b.read) {
      return a.read ? 1 : -1;
    }
    // Ensuite par date (plus récentes en premier)
    return new Date(b.sentDate).getTime() - new Date(a.sentDate).getTime();
  });
};

// =============================================================================
// TYPES DE PAYLOAD
// =============================================================================

/**
 * Payload pour l'action setNotifications
 * Utilisé lors du chargement initial ou de l'infinite scroll
 */
interface SetNotificationsPayload {
  /** Liste des notifications à ajouter */
  notifications: Notification[];
  /** Informations de pagination de l'API */
  pagination: {
    total: number;
    totalPages: number;
    page: number;
    size: number;
  };
  /** Si true, ajoute aux notifications existantes (infinite scroll) */
  append?: boolean;
}

/**
 * Payload pour mettre à jour le statut d'une notification
 */
interface UpdateStatusPayload {
  /** ID de la notification */
  id: string;
  /** Nouveau statut */
  status: NotificationStatus;
}

// =============================================================================
// SLICE REDUX
// =============================================================================

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    /**
     * Charge les notifications depuis l'API
     * 
     * Mode 'reset': Remplace toutes les notifications existantes
     * Mode 'append': Ajoute à la liste existante (infinite scroll)
     * 
     * @param state - État actuel
     * @param action - Payload avec notifications et pagination
     */
    setNotifications: (state, action: PayloadAction<SetNotificationsPayload>) => {
      const { notifications, pagination, append = false } = action.payload;
      
      if (append) {
        // Mode infinite scroll: éviter les doublons
        const existingIds = new Set(state.notifications.map(n => n.id));
        const newNotifications = notifications.filter(n => !existingIds.has(n.id));
        const combined = [...state.notifications, ...newNotifications];
        // Trier après ajout
        state.notifications = sortNotifications(combined);
      } else {
        // Mode reset: remplacer tout et trier
        state.notifications = sortNotifications(notifications);
      }
      
      // Recalculer le compteur de non lues
      state.unreadCount = state.notifications.filter(n => !n.read).length;
      
      // Mettre à jour la pagination
      state.pagination = {
        total: pagination.total,
        totalPages: pagination.totalPages,
        currentPage: pagination.page,
        size: pagination.size,
        hasMore: pagination.page < pagination.totalPages - 1,
      };
      
      state.lastFetchedAt = Date.now();
      state.isInitialized = true;
      state.error = null;
    },

    /**
     * Ajoute une notification reçue en temps réel via SSE
     * La notification est ajoutée en tête de liste (plus récente)
     * 
     * @param state - État actuel
     * @param action - Notification à ajouter
     */
    addNotification: (state, action: PayloadAction<Notification>) => {
      const exists = state.notifications.some(n => n.id === action.payload.id);
      if (!exists) {
        // Ajouter la notification
        state.notifications.push(action.payload);
        // Trier pour maintenir l'ordre (non-lues en haut)
        state.notifications = sortNotifications(state.notifications);
        
        // Incrémenter le compteur si non lue
        if (!action.payload.read) {
          state.unreadCount += 1;
        }
        
        // Mettre à jour le total
        state.pagination.total += 1;
      }
    },

    /**
     * Marque une notification comme lue
     * Met à jour l'état local (optimistic update)
     * 
     * @param state - État actuel
     * @param action - ID de la notification
     */
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        notification.status = 'READ';
        state.unreadCount = Math.max(0, state.unreadCount - 1);
        // Retrier pour déplacer la notification lue vers le bas
        state.notifications = sortNotifications(state.notifications);
      }
    },

    /**
     * Marque plusieurs notifications comme lues
     * 
     * @param state - État actuel
     * @param action - Tableau d'IDs
     */
    markMultipleAsRead: (state, action: PayloadAction<string[]>) => {
      let markedCount = 0;
      
      action.payload.forEach(id => {
        const notification = state.notifications.find(n => n.id === id);
        if (notification && !notification.read) {
          notification.read = true;
          notification.status = 'READ';
          markedCount += 1;
        }
      });
      
      state.unreadCount = Math.max(0, state.unreadCount - markedCount);
      // Retrier après marquage multiple
      if (markedCount > 0) {
        state.notifications = sortNotifications(state.notifications);
      }
    },

    /**
     * Marque toutes les notifications comme lues
     * Action globale de "tout marquer comme lu"
     * 
     * @param state - État actuel
     */
    markAllAsRead: (state) => {
      state.notifications.forEach(n => {
        n.read = true;
        n.status = 'READ';
      });
      state.unreadCount = 0;
      // Retrier après marquage global (toutes les notifications passent en bas)
      state.notifications = sortNotifications(state.notifications);
    },

    /**
     * Met à jour le statut d'une notification
     * 
     * @param state - État actuel
     * @param action - Payload avec ID et nouveau statut
     */
    updateNotificationStatus: (state, action: PayloadAction<UpdateStatusPayload>) => {
      const notification = state.notifications.find(n => n.id === action.payload.id);
      if (notification) {
        notification.status = action.payload.status;
        
        // Si marquée comme lue via statut
        if (action.payload.status === 'READ' && !notification.read) {
          notification.read = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      }
    },

    /**
     * Supprime une notification du cache
     * 
     * @param state - État actuel
     * @param action - ID de la notification
     */
    removeNotification: (state, action: PayloadAction<string>) => {
      const index = state.notifications.findIndex(n => n.id === action.payload);
      if (index !== -1) {
        const notification = state.notifications[index];
        
        // Décrémenter le compteur si non lue
        if (!notification.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        
        // Supprimer de la liste
        state.notifications.splice(index, 1);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      }
    },

    /**
     * Supprime plusieurs notifications
     * 
     * @param state - État actuel
     * @param action - Tableau d'IDs
     */
    removeMultipleNotifications: (state, action: PayloadAction<string[]>) => {
      action.payload.forEach(id => {
        const index = state.notifications.findIndex(n => n.id === id);
        if (index !== -1) {
          const notification = state.notifications[index];
          if (!notification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(index, 1);
          state.pagination.total = Math.max(0, state.pagination.total - 1);
        }
      });
    },

    /**
     * Réinitialise complètement le store notifications
     * Utilisé lors du logout ou changement d'utilisateur
     * 
     * @param state - État actuel
     */
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
      state.pagination = initialState.pagination;
      state.lastFetchedAt = null;
      state.isInitialized = false;
      state.error = null;
    },

    /**
     * Active/désactive l'état de chargement initial
     * 
     * @param state - État actuel
     * @param action - Boolean isLoading
     */
    setNotificationsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
      if (action.payload) {
        state.error = null;
      }
    },

    /**
     * Active/désactive l'état de chargement supplémentaire
     * Utilisé pour l'infinite scroll
     * 
     * @param state - État actuel
     * @param action - Boolean isLoadingMore
     */
    setNotificationsLoadingMore: (state, action: PayloadAction<boolean>) => {
      state.isLoadingMore = action.payload;
    },

    /**
     * Met à jour le compteur de non lues depuis l'API
     * Utilisé pour synchroniser avec le serveur
     * 
     * @param state - État actuel
     * @param action - Nouveau compteur
     */
    setUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
    },

    /**
     * Enregistre une erreur
     * 
     * @param state - État actuel
     * @param action - Message d'erreur
     */
    setNotificationsError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
      state.isLoadingMore = false;
    },
  },
});

// =============================================================================
// EXPORTS DES ACTIONS
// =============================================================================

export const {
  setNotifications,
  addNotification,
  markAsRead,
  markMultipleAsRead,
  markAllAsRead,
  updateNotificationStatus,
  removeNotification,
  removeMultipleNotifications,
  clearNotifications,
  setNotificationsLoading,
  setNotificationsLoadingMore,
  setUnreadCount,
  setNotificationsError,
} = notificationsSlice.actions;

// =============================================================================
// SÉLECTEURS
// =============================================================================

/**
 * Type pour l'état root avec le slice notifications
 */
type RootStateWithNotifications = { notifications: NotificationsState };

/**
 * Sélectionne la liste des notifications
 */
export const selectNotifications = (state: RootStateWithNotifications) => 
  state.notifications.notifications;

/**
 * Sélectionne le compteur de notifications non lues
 */
export const selectUnreadCount = (state: RootStateWithNotifications) => 
  state.notifications.unreadCount;

/**
 * Sélectionne les informations de pagination
 */
export const selectNotificationsPagination = (state: RootStateWithNotifications) => 
  state.notifications.pagination;

/**
 * Sélectionne l'état de chargement initial
 */
export const selectNotificationsLoading = (state: RootStateWithNotifications) => 
  state.notifications.isLoading;

/**
 * Sélectionne l'état de chargement supplémentaire (infinite scroll)
 */
export const selectNotificationsLoadingMore = (state: RootStateWithNotifications) => 
  state.notifications.isLoadingMore;

/**
 * Sélectionne si le store a été initialisé
 */
export const selectNotificationsInitialized = (state: RootStateWithNotifications) => 
  state.notifications.isInitialized;

/**
 * Sélectionne l'erreur éventuelle
 */
export const selectNotificationsError = (state: RootStateWithNotifications) => 
  state.notifications.error;

/**
 * Sélectionne le timestamp du dernier fetch
 */
export const selectLastFetchedAt = (state: RootStateWithNotifications) => 
  state.notifications.lastFetchedAt;

/**
 * Sélectionne une notification par son ID
 */
export const selectNotificationById = (id: string) => 
  (state: RootStateWithNotifications) => 
    state.notifications.notifications.find(n => n.id === id);

/**
 * Sélectionne les notifications non lues uniquement
 */
export const selectUnreadNotifications = (state: RootStateWithNotifications) => 
  state.notifications.notifications.filter(n => !n.read);

// =============================================================================
// EXPORT PAR DÉFAUT
// =============================================================================

export default notificationsSlice.reducer;
