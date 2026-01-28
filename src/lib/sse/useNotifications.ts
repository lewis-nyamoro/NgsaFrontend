'use client';

/**
 * Hook React pour la gestion des notifications SSE
 * Se connecte automatiquement si l'utilisateur est authentifié
 * Stocke les 50 dernières notifications
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { sseClient } from './SseClient';
import { config } from '@/lib/config';
import { 
  Notification, 
  DocumentSharedEvent, 
  ConnectionState,
  ConnectedEvent,
  ErrorEvent as SSEErrorEvent
} from './types';

const MAX_NOTIFICATIONS = 50;

function getTokenFromStorage(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(config.tokenKey);
}

interface UseNotificationsOptions {
  autoConnect?: boolean;
  onNotification?: (notification: Notification) => void;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  connectionState: ConnectionState;
  error: string | null;
  connect: () => void;
  disconnect: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  removeNotification: (id: string) => void;
}

export function useNotifications(options: UseNotificationsOptions = {}): UseNotificationsReturn {
  const { autoConnect = true, onNotification } = options;
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [error, setError] = useState<string | null>(null);
  
  const onNotificationRef = useRef(onNotification);
  onNotificationRef.current = onNotification;

  const { isAuthenticated, token } = useSelector((state: RootState) => state.auth);

  const isConnected = connectionState === 'connected';
  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => {
      const newNotifications = [notification, ...prev];
      return newNotifications.slice(0, MAX_NOTIFICATIONS);
    });
    
    onNotificationRef.current?.(notification);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const connect = useCallback(() => {
    const effectiveToken = token || getTokenFromStorage();
    if (sseClient && !sseClient.isConnected() && effectiveToken) {
      sseClient.connect(effectiveToken);
    }
  }, [token]);

  const disconnect = useCallback(() => {
    sseClient?.disconnect();
  }, []);

  useEffect(() => {
    if (!sseClient) return;

    const unsubConnectionState = sseClient.on('connectionStateChange', (state: ConnectionState) => {
      setConnectionState(state);
      setError(state === 'error' ? 'Connection error' : null);
    });

    const unsubConnected = sseClient.on('connected', () => {
      setError(null);
    });

    const unsubDocumentShared = sseClient.on('document-shared', (data: DocumentSharedEvent) => {
      const notification: Notification = {
        id: `doc-${data.documentId}-${Date.now()}`,
        type: 'DOCUMENT_SHARED',
        title: 'Document partagé',
        message: data.message || `${data.sharedBy} a partagé "${data.documentName}" avec ${data.sharedToTeam}`,
        timestamp: data.timestamp || new Date().toISOString(),
        read: false,
        data: data,
        actionUrl: `/ged/documents?id=${data.documentId}`,
      };
      addNotification(notification);
    });

    const unsubError = sseClient.on('error', (data: SSEErrorEvent) => {
      setError(data.message || 'Erreur de connexion');
    });

    return () => {
      unsubConnectionState();
      unsubConnected();
      unsubDocumentShared();
      unsubError();
    };
  }, [addNotification]);

  useEffect(() => {
    const effectiveToken = token || getTokenFromStorage();
    
    if (autoConnect && sseClient && effectiveToken && !sseClient.isConnected()) {
      sseClient.connect(effectiveToken);
    }
  }, [autoConnect, isAuthenticated, token]);

  return {
    notifications,
    unreadCount,
    isConnected,
    connectionState,
    error,
    connect,
    disconnect,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    removeNotification,
  };
}

export default useNotifications;
