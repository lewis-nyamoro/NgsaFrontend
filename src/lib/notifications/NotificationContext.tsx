'use client';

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
  useRef 
} from 'react';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { sseClient } from './SSEClient';
import { 
  Notification, 
  DocumentShareData, 
  ConnectionState,
  SSEEvent 
} from './types';
import { RootState, AppDispatch } from '@/store';
import { config } from '@/lib/config';
import { notificationsService } from '@/services/notificationsService';
import {
  addNotification as addNotificationAction,
  markAsRead as markAsReadAction,
  markAllAsRead as markAllAsReadAction,
  clearNotifications as clearNotificationsAction,
  removeNotification as removeNotificationAction,
  setUnreadCount as setUnreadCountAction,
  selectNotifications,
  selectUnreadCount,
} from '@/store/slices/notificationsSlice';
import NotificationToast from './NotificationToast';

interface NotificationContextValue {
  /** Liste des notifications en cache */
  notifications: Notification[];
  /** Nombre de notifications non lues */
  unreadCount: number;
  /** État de la connexion SSE */
  connectionState: ConnectionState;
  /** Connexion SSE active ? */
  isConnected: boolean;
  /** Connecter au SSE */
  connect: () => void;
  /** Déconnecter du SSE */
  disconnect: () => void;
  /** Marquer une notification comme lue (store + API) */
  markAsRead: (id: string) => Promise<void>;
  /** Marquer toutes comme lues (store + API) */
  markAllAsRead: () => Promise<void>;
  /** Vider le cache local */
  clearNotifications: () => void;
  /** Supprimer une notification (store uniquement) */
  removeNotification: (id: string) => void;
  /** Supprimer une notification (store + API) */
  deleteNotification: (id: string) => Promise<void>;
  /** Rafraîchir le compteur de non lues depuis l'API */
  refreshUnreadCount: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotifications(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}

function getTokenFromStorage(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(config.tokenKey);
}

interface NotificationProviderProps {
  children: React.ReactNode;
  showToasts?: boolean;
}

export function NotificationProvider({ 
  children, 
  showToasts = true 
}: NotificationProviderProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  
  // Données depuis le store Redux
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const token = useSelector((state: RootState) => state.auth.token);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  const hasConnectedRef = useRef(false);
  const hasFetchedMissedRef = useRef(false);
  const showToastsRef = useRef(showToasts);
  const pendingToastsRef = useRef<Notification[]>([]);
  
  useEffect(() => {
    showToastsRef.current = showToasts;
  }, [showToasts]);

  // Afficher les toasts en attente quand la page redevient visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && pendingToastsRef.current.length > 0) {
        pendingToastsRef.current.forEach((notification, index) => {
          setTimeout(() => {
            toast.custom(
              (t) => (
                <NotificationToast 
                  notification={notification} 
                  visible={t.visible} 
                  onClose={() => toast.dismiss(t.id)}
                />
              ),
              { duration: 5000, position: 'top-right' }
            );
          }, index * 300);
        });
        pendingToastsRef.current = [];
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Actions synchronisées avec le store
  const addNotification = useCallback((notification: Notification) => {
    dispatch(addNotificationAction(notification));
  }, [dispatch]);

  // Marquer comme lue (optimistic update + API)
  const markAsRead = useCallback(async (id: string) => {
    dispatch(markAsReadAction(id));
    try {
      await notificationsService.markAsRead(id);
    } catch (error) {
      console.error('Erreur markAsRead:', error);
    }
  }, [dispatch]);

  // Marquer toutes comme lues (optimistic update + API)
  const markAllAsRead = useCallback(async () => {
    dispatch(markAllAsReadAction());
    try {
      await notificationsService.markAllAsRead();
    } catch (error) {
      console.error('Erreur markAllAsRead:', error);
    }
  }, [dispatch]);

  const clearNotifications = useCallback(() => {
    dispatch(clearNotificationsAction());
  }, [dispatch]);

  // Supprimer du store uniquement (sans appel API)
  const removeNotification = useCallback((id: string) => {
    dispatch(removeNotificationAction(id));
  }, [dispatch]);

  // Supprimer une notification (optimistic update + API)
  const deleteNotification = useCallback(async (id: string) => {
    dispatch(removeNotificationAction(id));
    try {
      await notificationsService.delete(id);
    } catch (error) {
      console.error('Erreur deleteNotification:', error);
    }
  }, [dispatch]);

  // Rafraîchir le compteur de non lues depuis l'API
  const refreshUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsService.getUnreadCount();
      if (response.data) {
        dispatch(setUnreadCountAction(response.data.count));
      }
    } catch (error) {
      console.error('Erreur refreshUnreadCount:', error);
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
  

  // Connexion automatique quand authentifié
  useEffect(() => {
    const effectiveToken = token || getTokenFromStorage();
    
    if (isAuthenticated && effectiveToken && sseClient && !hasConnectedRef.current) {
      hasConnectedRef.current = true;
      sseClient.connect(effectiveToken);
    }
  }, [isAuthenticated, token]);

  // Configuration des listeners SSE
  useEffect(() => {
    if (!sseClient) return;

    const unsubConnectionState = sseClient.on<{ state: ConnectionState }>(
      'connectionStateChange',
      (event) => {
        setConnectionState(event.data.state);
      }
    );

    // Récupérer les notifications en retard à la première connexion SSE uniquement
    const unsubConnected = sseClient.on('connected', async () => {
      // Ne fetch qu'une seule fois par session
      if (hasFetchedMissedRef.current) return;
      hasFetchedMissedRef.current = true;
      
      try {
        const response = await notificationsService.getList({ channel: 'internal', size: 20 });
        const missedNotifications = response.data?.notifications || [];
        
        missedNotifications.forEach((notif: Notification) => {
          dispatch(addNotificationAction({
            ...notif,
            read: notif.read ?? false,
          }));
        });
      } catch {
        // Silently fail - notifications will come via SSE
      }
    });

    const unsubDocumentShared = sseClient.on<DocumentShareData>(
      'document-shared',
      (event: SSEEvent<DocumentShareData>) => {
        const data = event.data;
        
        const notification: Notification = {
          id: `share-${data.documentId}-${Date.now()}`,
          companyId: '',
          userId: '',
          teamId: null,
          channel: 'internal',
          type: 'info',
          category: 'document_share',
          title: 'Nouveau document partagé',
          message: `${data.sharedBy} a partagé "${data.documentName}" avec ${data.sharedToTeam}`,
          sentDate: data.timestamp,
          data,
          read: false,
          actionId: null,
          departmentId: null,
          departmentName: null,
        };

        dispatch(addNotificationAction(notification));

        if (showToastsRef.current) {
          // Si la page est cachée, mettre le toast en attente
          if (document.hidden) {
            pendingToastsRef.current.push(notification);
          } else {
            toast.custom(
              (t) => (
                <NotificationToast 
                  notification={notification} 
                  visible={t.visible}
                  onClose={() => toast.dismiss(t.id)}
                />
              ),
              { duration: 5000, position: 'top-right' }
            );
          }
        }
      }
    );

    const unsubError = sseClient.on<{ error: string; fatal?: boolean }>(
      'error',
      (event) => {
        if (event.data.fatal) {
          hasConnectedRef.current = false;
        }
      }
    );

    return () => {
      unsubConnectionState();
      unsubConnected();
      unsubDocumentShared();
      unsubError();
    };
  }, [dispatch]);

  const isConnected = connectionState === 'connected';

  const contextValue: NotificationContextValue = {
    notifications,
    unreadCount,
    connectionState,
    isConnected,
    connect,
    disconnect,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    removeNotification,
    deleteNotification,
    refreshUnreadCount,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationProvider;
