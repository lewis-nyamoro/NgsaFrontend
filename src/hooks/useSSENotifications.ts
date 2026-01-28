'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  sseNotificationService, 
  SSENotificationEvent, 
  ShareNotificationData 
} from '@/services/sseNotificationService';
import { addNotification } from '@/store/slices/notificationsSlice';
import { RootState } from '@/store';

interface UseSSENotificationsOptions {
  autoConnect?: boolean;
  onDocumentShared?: (data: ShareNotificationData) => void;
  onConnected?: () => void;
  onError?: (error: string) => void;
}

interface UseSSENotificationsReturn {
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  lastNotification: ShareNotificationData | null;
}

/**
 * Hook pour gérer les notifications SSE en temps réel
 * Récupère automatiquement le token JWT depuis le store Redux
 * 
 * @example
 * ```tsx
 * const { isConnected, lastNotification } = useSSENotifications({
 *   autoConnect: true,
 *   onDocumentShared: (data) => {
 *     toast.info(`${data.sharedBy} a partagé "${data.documentName}" avec ${data.sharedToTeam}`);
 *     refetchDocuments();
 *   }
 * });
 * ```
 */
export function useSSENotifications(
  options: UseSSENotificationsOptions = {}
): UseSSENotificationsReturn {
  const {
    autoConnect = true,
    onDocumentShared,
    onConnected,
    onError,
  } = options;

  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.token);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [isConnected, setIsConnected] = useState(false);
  const [lastNotification, setLastNotification] = useState<ShareNotificationData | null>(null);

  // Utiliser useRef pour les callbacks afin d'éviter les re-renders
  const onDocumentSharedRef = useRef(onDocumentShared);
  const onConnectedRef = useRef(onConnected);
  const onErrorRef = useRef(onError);

  // Mettre à jour les refs quand les callbacks changent
  useEffect(() => {
    onDocumentSharedRef.current = onDocumentShared;
    onConnectedRef.current = onConnected;
    onErrorRef.current = onError;
  }, [onDocumentShared, onConnected, onError]);

  // Ref pour éviter les connexions multiples
  const hasConnectedRef = useRef(false);

  const connect = useCallback(() => {
    if (token) {
      sseNotificationService.connect(token);
    }
  }, [token]);

  const disconnect = useCallback(() => {
    sseNotificationService.disconnect();
    setIsConnected(false);
    hasConnectedRef.current = false;
  }, []);

  // Connexion automatique si authentifié
  useEffect(() => {
    if (autoConnect && isAuthenticated && token && !hasConnectedRef.current) {
      hasConnectedRef.current = true;
      sseNotificationService.forceReconnect(token);
    }
  }, [autoConnect, isAuthenticated, token]);

  // Configuration des listeners SSE
  useEffect(() => {
    const unsubscribeConnected = sseNotificationService.on('connected', () => {
      setIsConnected(true);
      onConnectedRef.current?.();
    });

    const unsubscribeDocumentShared = sseNotificationService.on(
      'document-shared',
      (event: SSENotificationEvent) => {
        const data = event.data as ShareNotificationData;
        setLastNotification(data);

        dispatch(
          addNotification({
            id: `share-${data.documentId}-${Date.now()}`,
            type: 'INFO',
            title: 'Nouveau document partagé',
            message: `${data.sharedBy} a partagé "${data.documentName}" avec l'équipe ${data.sharedToTeam}`,
            read: false,
            createdAt: data.timestamp,
            actionUrl: `/ged/documents?id=${data.documentId}`,
            metadata: {
              documentId: data.documentId,
              teamId: data.sharedToTeamId,
              sharedBy: data.sharedBy,
              sharedById: data.sharedById,
            },
          })
        );

        onDocumentSharedRef.current?.(data);
      }
    );

    const unsubscribeError = sseNotificationService.on('error', (event) => {
      setIsConnected(false);
      onErrorRef.current?.(event.data as string);
    });

    return () => {
      unsubscribeConnected();
      unsubscribeDocumentShared();
      unsubscribeError();
    };
  }, [dispatch]);

  return {
    isConnected,
    connect,
    disconnect,
    lastNotification,
  };
}
