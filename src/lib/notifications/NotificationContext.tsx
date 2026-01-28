'use client';

/**
 * @fileoverview Context React pour les notifications SSE
 * 
 * Fournit:
 * - Connexion automatique au SSE quand authentifié
 * - Gestion de l'état des notifications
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
  useMemo 
} from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { sseClient } from './SSEClient';
import { 
  Notification, 
  DocumentShareData, 
  ConnectionState,
  SSEEvent 
} from './types';
import { RootState } from '@/store';
import { config } from '@/lib/config';
import { notificationsService } from '@/services/notificationsService';
import NotificationToast from './NotificationToast';

const MAX_NOTIFICATIONS = 50;

interface NotificationContextValue {
  notifications: Notification[];
  unreadCount: number;
  connectionState: ConnectionState;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  removeNotification: (id: string) => void;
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  
  const token = useSelector((state: RootState) => state.auth.token);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  const hasConnectedRef = useRef(false);
  const showToastsRef = useRef(showToasts);
  
  useEffect(() => {
    showToastsRef.current = showToasts;
  }, [showToasts]);

  const addNotification = useCallback((notification: Notification) => {
    setNotifications((prev) => {
      const exists = prev.some((n) => n.id === notification.id);
      if (exists) return prev;
      return [notification, ...prev].slice(0, MAX_NOTIFICATIONS);
    });
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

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

    // Récupérer les notifications en retard à la connexion SSE
    const unsubConnected = sseClient.on('connected', async () => {
      try {
        const response = await notificationsService.getList({ unreadOnly: true, limit: 20 });
        const missedNotifications = response.data || response.content || [];
        
        missedNotifications.forEach((notif: Notification) => {
          addNotification({
            ...notif,
            read: notif.read ?? false,
          });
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
          type: 'DOCUMENT_SHARED',
          title: 'Nouveau document partagé',
          message: `${data.sharedBy} a partagé "${data.documentName}" avec ${data.sharedToTeam}`,
          data,
          read: false,
          createdAt: data.timestamp,
        };

        addNotification(notification);

        if (showToastsRef.current) {
          toast.custom(
            (t) => <NotificationToast notification={notification} visible={t.visible} />,
            { duration: 8000, position: 'top-right' }
          );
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
  }, [addNotification]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const isConnected = connectionState === 'connected';

  const contextValue: NotificationContextValue = useMemo(
    () => ({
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
    }),
    [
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
    ]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationProvider;
