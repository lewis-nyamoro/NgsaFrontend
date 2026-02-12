/**
 * @fileoverview Redux slice pour la gestion des notifications
 *
 * Gère:
 * - Liste des notifications (cache local)
 * - Compteur de non-lues
 * - Pagination (infinite scroll)
 * - États de chargement
 * - Sélecteurs dérivés pour les compteurs par catégorie
 */

import { createSlice, PayloadAction, createSelector } from "@reduxjs/toolkit";
import type { Notification } from "@/lib/notifications/types";
import type { RootState } from "@/store";

// =============================================================================
// TYPES
// =============================================================================

interface NotificationsPagination {
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasMore: boolean;
}

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  pagination: NotificationsPagination;
  isLoading: boolean;
  isLoadingMore: boolean;
  isInitialized: boolean;
  error: string | null;
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  pagination: {
    total: 0,
    totalPages: 0,
    currentPage: 0,
    pageSize: 15,
    hasMore: true,
  },
  isLoading: false,
  isLoadingMore: false,
  isInitialized: false,
  error: null,
};

// =============================================================================
// SLICE
// =============================================================================

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    /**
     * Définit les notifications (remplace ou append selon le flag)
     */
    setNotifications(
      state,
      action: PayloadAction<{
        notifications: Notification[];
        pagination: {
          total: number;
          totalPages: number;
          page: number;
          size: number;
        };
        append?: boolean;
      }>,
    ) {
      const { notifications, pagination, append } = action.payload;

      if (append) {
        // Ajouter sans doublons
        const existingIds = new Set(state.notifications.map((n) => n.id));
        const newNotifications = notifications.filter(
          (n) => !existingIds.has(n.id),
        );
        state.notifications = [...state.notifications, ...newNotifications];
      } else {
        state.notifications = notifications;
      }

      state.pagination = {
        total: pagination.total,
        totalPages: pagination.totalPages,
        currentPage: pagination.page,
        pageSize: pagination.size,
        hasMore: pagination.page + 1 < pagination.totalPages,
      };

      // Recalculer le compteur de non-lues
      state.unreadCount = state.notifications.filter((n) => !n.read).length;
      state.isInitialized = true;
    },

    /**
     * Ajoute une nouvelle notification (évite les doublons)
     */
    addNotification(state, action: PayloadAction<Notification>) {
      const exists = state.notifications.some(
        (n) => n.id === action.payload.id,
      );
      if (!exists) {
        state.notifications.unshift(action.payload);
        if (!action.payload.read) {
          state.unreadCount += 1;
        }
      }
    },

    /**
     * Marque une notification comme lue (optimistic update)
     */
    markAsRead(state, action: PayloadAction<string>) {
      const notification = state.notifications.find(
        (n) => n.id === action.payload,
      );
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    /**
     * Marque toutes les notifications comme lues
     */
    markAllAsRead(state) {
      state.notifications.forEach((n) => {
        n.read = true;
      });
      state.unreadCount = 0;
    },

    /**
     * Supprime une notification
     */
    removeNotification(state, action: PayloadAction<string>) {
      const index = state.notifications.findIndex(
        (n) => n.id === action.payload,
      );
      if (index !== -1) {
        const wasUnread = !state.notifications[index].read;
        state.notifications.splice(index, 1);
        if (wasUnread) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      }
    },

    /**
     * Vide toutes les notifications
     */
    clearNotifications(state) {
      state.notifications = [];
      state.unreadCount = 0;
      state.isInitialized = false;
      state.pagination = initialState.pagination;
    },

    /**
     * Met à jour le compteur de non-lues (depuis l'API)
     */
    setUnreadCount(state, action: PayloadAction<number>) {
      state.unreadCount = action.payload;
    },

    /**
     * États de chargement
     */
    setNotificationsLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },

    setNotificationsLoadingMore(state, action: PayloadAction<boolean>) {
      state.isLoadingMore = action.payload;
    },

    setNotificationsError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

// =============================================================================
// ACTIONS
// =============================================================================

export const {
  setNotifications,
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearNotifications,
  setUnreadCount,
  setNotificationsLoading,
  setNotificationsLoadingMore,
  setNotificationsError,
} = notificationsSlice.actions;

// =============================================================================
// SELECTORS
// =============================================================================

const selectNotificationsState = (state: RootState) => state.notifications;

export const selectNotifications = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.notifications,
);

export const selectUnreadCount = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.unreadCount,
);

export const selectNotificationsPagination = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.pagination,
);

export const selectNotificationsLoading = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.isLoading,
);

export const selectNotificationsLoadingMore = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.isLoadingMore,
);

export const selectNotificationsInitialized = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.isInitialized,
);

export const selectNotificationsError = createSelector(
  [selectNotificationsState],
  (notifState) => notifState.error,
);

/**
 * Compteur de documents non-lus partagés via équipes
 * Dérivé de la liste des notifications (source unique de vérité)
 */
export const selectUnreadTeamDocuments = createSelector(
  [selectNotifications],
  (notifications: Notification[]) =>
    notifications.filter(
      (n: Notification) => !n.read && n.category === "document" && n.teamId !== null,
    ).length,
);

/**
 * Compteur de documents non-lus partagés directement à l'utilisateur
 * Dérivé de la liste des notifications (source unique de vérité)
 */
export const selectUnreadUserDocuments = createSelector(
  [selectNotifications],
  (notifications: Notification[]) =>
    notifications.filter(
      (n: Notification) => !n.read && n.category === "document" && !n.teamId,
    ).length,
);

// =============================================================================
// EXPORT
// =============================================================================

export default notificationsSlice.reducer;
