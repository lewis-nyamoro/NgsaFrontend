"use client";

/**
 * @fileoverview Context React pour les notifications SSE
 *
 * Fournit:
 * - Connexion automatique au SSE quand authentifié
 * - Synchronisation avec le store Redux
 * - Affichage des toasts pour les nouvelles notifications
 * - Déconnexion uniquement au logout (pas au unmount)
 */

import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  useRef,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";

import { sseClient } from "./SSEClient";
import {
  Notification,
  DocumentShareData,
  ConnectionState,
  SSEEvent,
} from "./types";
import { RootState, AppDispatch } from "@/store";
import { config } from "@/lib/config";
import { notificationsService } from "@/services/notificationsService";
import {
  addNotification as addNotificationAction,
  setNotifications,
  markAsRead as markAsReadAction,
  markAllAsRead as markAllAsReadAction,
  clearNotifications as clearNotificationsAction,
  removeNotification as removeNotificationAction,
  setUnreadCount as setUnreadCountAction,
  selectNotifications,
  selectUnreadCount,
  selectUnreadTeamDocuments,
  selectUnreadUserDocuments,
} from "@/store/slices/notificationsSlice";
import NotificationToast from "./NotificationToast";
import { useNotificationSound } from "./useNotificationSound";
import { QUERY_KEYS } from "@/core/constants";

// =============================================================================
// TYPES
// =============================================================================

interface NotificationContextValue {
  notifications: Notification[];
  unreadCount: number;
  connectionState: ConnectionState;
  isConnected: boolean;
  unreadTeamDocuments: number;
  unreadUserDocuments: number;
  connect: () => void;
  disconnect: () => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearNotifications: () => void;
  removeNotification: (id: string) => void;
  deleteNotification: (id: string) => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
  onDocumentUpload: (cb: (data: DocumentShareData) => void) => () => void;
  onDocumentShared: (cb: (data: DocumentShareData) => void) => () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

// =============================================================================
// HOOK
// =============================================================================

export function useNotifications(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider",
    );
  }
  return context;
}

// =============================================================================
// HELPERS
// =============================================================================

function getTokenFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(config.tokenKey);
}

// =============================================================================
// PROVIDER
// =============================================================================

interface NotificationProviderProps {
  children: React.ReactNode;
  showToasts?: boolean;
}

export function NotificationProvider({
  children,
  showToasts = true,
}: NotificationProviderProps) {
  const dispatch = useDispatch<AppDispatch>();
  const queryClient = useQueryClient();
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("disconnected");

  // Son de notification
  const { playNotificationSound } = useNotificationSound();
  const playNotificationSoundRef = useRef(playNotificationSound);

  // Données depuis le store Redux
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const token = useSelector((state: RootState) => state.auth.token);
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );
  const unreadTeamDocuments = useSelector(selectUnreadTeamDocuments);
  const unreadUserDocuments = useSelector(selectUnreadUserDocuments);

  // Refs pour éviter les closures stales
  const hasConnectedRef = useRef(false);
  const hasFetchedMissedRef = useRef(false);
  const showToastsRef = useRef(showToasts);
  const pendingToastsRef = useRef<Notification[]>([]);

  useEffect(() => {
    playNotificationSoundRef.current = playNotificationSound;
  }, [playNotificationSound]);

  useEffect(() => {
    showToastsRef.current = showToasts;
  }, [showToasts]);

  // Afficher les toasts en attente quand la page redevient visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && pendingToastsRef.current.length > 0) {
        pendingToastsRef.current.forEach((notification, index) => {
          setTimeout(() => {
            playNotificationSoundRef.current();
            toast.custom(
              (t) => (
                <NotificationToast
                  notification={notification}
                  visible={t.visible}
                  onClose={() => toast.dismiss(t.id)}
                  onOpenPanel={() => {}}
                />
              ),
              { duration: 5000, position: "top-right" },
            );
          }, index * 300);
        });
        pendingToastsRef.current = [];
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // ─── Actions synchronisées avec le store ──────────────────────────────

  const addNotification = useCallback(
    (notification: Notification) => {
      dispatch(addNotificationAction(notification));
    },
    [dispatch],
  );

  const markAsRead = useCallback(
    async (id: string) => {
      dispatch(markAsReadAction(id));
      try {
        await notificationsService.markAsRead(id);
      } catch (error) {
        console.error("Erreur markAsRead:", error);
      }
    },
    [dispatch],
  );

  const markAllAsRead = useCallback(async () => {
    dispatch(markAllAsReadAction());
    try {
      await notificationsService.markAllAsRead();
    } catch (error) {
      console.error("Erreur markAllAsRead:", error);
    }
  }, [dispatch]);

  const clearNotifications = useCallback(() => {
    dispatch(clearNotificationsAction());
  }, [dispatch]);

  const removeNotification = useCallback(
    (id: string) => {
      dispatch(removeNotificationAction(id));
    },
    [dispatch],
  );

  const deleteNotification = useCallback(
    async (id: string) => {
      dispatch(removeNotificationAction(id));
    },
    [dispatch],
  );

  const onDocumentUpload = useCallback(
    (callback: (data: DocumentShareData) => void) => {
      if (!sseClient) return () => {};
      return sseClient.on<DocumentShareData>(
        "document-upload",
        (event: SSEEvent<DocumentShareData>) => callback(event.data),
      );
    },
    [],
  );

  const onDocumentShared = useCallback(
    (callback: (data: DocumentShareData) => void) => {
      if (!sseClient) return () => {};
      return sseClient.on<DocumentShareData>(
        "document-shared",
        (event: SSEEvent<DocumentShareData>) => callback(event.data),
      );
    },
    [],
  );

  const refreshUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsService.getUnreadCount();
      if (response.data) {
        dispatch(setUnreadCountAction(response.data.count));
      }
    } catch (error) {
      console.error("Erreur refreshUnreadCount:", error);
    }
  }, [dispatch]);

  const connect = useCallback(() => {
    const effectiveToken = token || getTokenFromStorage();
    if (effectiveToken && sseClient) {
      sseClient.connect(effectiveToken);
    }
  }, [token]);

  const disconnect = useCallback(() => {
    if (sseClient) {
      sseClient.disconnect();
      hasConnectedRef.current = false;
    }
  }, []);

  // ─── Connexion automatique quand authentifié ──────────────────────────

  useEffect(() => {
    const effectiveToken = token || getTokenFromStorage();
    if (
      isAuthenticated &&
      effectiveToken &&
      sseClient &&
      !hasConnectedRef.current
    ) {
      hasConnectedRef.current = true;
      sseClient.connect(effectiveToken);
    }
  }, [isAuthenticated, token]);

  // ─── Configuration des listeners SSE ──────────────────────────────────

  useEffect(() => {
    if (!sseClient) return;

    const unsubConnectionState = sseClient.on<{ state: ConnectionState }>(
      "connectionStateChange",
      (event) => setConnectionState(event.data.state),
    );

    // Récupérer les notifications manquées à la première connexion
    const unsubConnected = sseClient.on("connected", async () => {
      if (hasFetchedMissedRef.current) return;
      hasFetchedMissedRef.current = true;

      try {
        const response = await notificationsService.getList({
          channel: "internal",
          size: 20,
        });
        const missedNotifications = response.data?.notifications || [];
        missedNotifications.forEach((notif: Notification) => {
          dispatch(
            addNotificationAction({ ...notif, read: notif.read ?? false }),
          );
        });
      } catch {
        // Silently fail — notifications will come via SSE
      }
    });

    // Écouter document-upload pour recharger uniquement la liste principale
    const unsubDocumentUpload = sseClient.on<DocumentShareData>(
      "document-upload",
      async () => {
        try {
          queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsList });
          await queryClient.refetchQueries({
            queryKey: QUERY_KEYS.documentsList,
            type: "active",
          });
        } catch {
          // Ne pas bloquer si le refetch échoue
        }
      },
    );

    // Écouter document-shared : invalidation ciblée selon le type de partage
    const unsubDocumentShared = sseClient.on<DocumentShareData>(
      "document-shared",
      async (event: SSEEvent<DocumentShareData>) => {
        const data = event.data;
        const isTeamShare = !!data.sharedToTeamId;

        // Invalidation ciblée : seule la catégorie concernée est rechargée
        try {
          if (isTeamShare) {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsTeamShared });
            await queryClient.refetchQueries({
              queryKey: QUERY_KEYS.documentsTeamShared,
              type: "active",
            });
          } else {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsShared });
            await queryClient.refetchQueries({
              queryKey: QUERY_KEYS.documentsShared,
              type: "active",
            });
          }
        } catch {
          // Ne pas bloquer la notification si le refetch échoue
        }

        // Recharger les notifications depuis l'API pour obtenir les vrais IDs
        try {
          const response = await notificationsService.getList({
            channel: "internal",
            size: 5,
          });
          const latestNotifications = response.data?.notifications || [];

          const newNotification = latestNotifications.find(
            (notif) =>
              notif.category === "document" &&
              notif.message.includes(data.documentName) &&
              !notif.read,
          );

          if (newNotification) {
            dispatch(addNotificationAction(newNotification));
            playNotificationSoundRef.current();

            if (showToastsRef.current) {
              if (document.hidden) {
                pendingToastsRef.current.push(newNotification);
              } else {
                toast.custom(
                  (t) => (
                    <NotificationToast
                      notification={newNotification}
                      visible={t.visible}
                      onClose={() => toast.dismiss(t.id)}
                      onOpenPanel={() => {}}
                    />
                  ),
                  { duration: 5000, position: "top-right" },
                );
              }
            }
          }
        } catch (error) {
          console.error(
            "[SSE] Erreur lors du rechargement des notifications:",
            error,
          );
        }
      },
    );

        // Écouter document-upload pour recharger uniquement la liste principale
    const unsubDocumentUpdated = sseClient.on<DocumentShareData>(
      "document-updated",
      async () => {
        try {
          queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documentsList });
          await queryClient.refetchQueries({
            queryKey: QUERY_KEYS.documentsList,
            type: "active",
          });
        } catch {
          // Ne pas bloquer si le refetch échoue
        }
      },
    );

    const unsubError = sseClient.on<{ error: string; fatal?: boolean }>(
      "error",
      (event) => {
        if (event.data.fatal) {
          hasConnectedRef.current = false;
        }
      },
    );

    return () => {
      unsubConnectionState();
      unsubConnected();
      unsubDocumentUpload();
      unsubDocumentShared();
      unsubDocumentUpdated();
      unsubError();
    };
  }, [dispatch, queryClient]);

  // ─── Context value ────────────────────────────────────────────────────

  const isConnected = connectionState === "connected";

  const contextValue: NotificationContextValue = {
    notifications,
    unreadCount,
    connectionState,
    isConnected,
    unreadTeamDocuments,
    unreadUserDocuments,
    connect,
    disconnect,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    removeNotification,
    deleteNotification,
    refreshUnreadCount,
    onDocumentUpload,
    onDocumentShared,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationProvider;
