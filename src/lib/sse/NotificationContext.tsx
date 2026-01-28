'use client';

/**
 * @fileoverview Context React pour les notifications SSE
 * 
 * Fournit un accès global à l'état des notifications et aux méthodes
 * de gestion (marquer comme lu, supprimer, etc.)
 */

import React, { createContext, useContext, useCallback } from 'react';
import { useNotifications } from './useNotifications';
import { Notification, ConnectionState, DocumentSharedEvent } from './types';
import toast from 'react-hot-toast';

interface NotificationContextValue {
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

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotificationContext(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
}

// Composant Toast moderne et élégant
function DocumentSharedToast({ 
  notification, 
}: { 
  notification: Notification; 
}) {
  const data = notification.data as DocumentSharedEvent | undefined;
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      padding: '16px 20px',
      minWidth: '320px',
      maxWidth: '380px',
      background: 'linear-gradient(145deg, #ffffff 0%, #fafbfc 100%)',
      borderRadius: '16px',
      boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      backdropFilter: 'blur(20px)',
      animation: 'slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    }}>
      
      {/* Avatar/Icône avec gradient */}
      <div style={{
        position: 'relative',
        flexShrink: 0,
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px -3px rgba(102, 126, 234, 0.5)',
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/>
          </svg>
        </div>
        {/* Indicateur de notification */}
        <div style={{
          position: 'absolute',
          top: '-2px',
          right: '-2px',
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          background: '#10b981',
          border: '2px solid #ffffff',
          boxShadow: '0 2px 4px rgba(16, 185, 129, 0.4)',
        }} />
      </div>

      {/* Contenu */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Titre principal */}
        <div style={{
          fontSize: '14px',
          fontWeight: 600,
          color: '#1a1a2e',
          marginBottom: '4px',
          letterSpacing: '-0.01em',
        }}>
          Nouveau document partagé
        </div>
        
        {/* Nom du document */}
        <div style={{
          fontSize: '13px',
          color: '#64748b',
          marginBottom: '8px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          <span style={{ 
            color: '#334155', 
            fontWeight: 500,
          }}>
            {data?.documentName || 'Document'}
          </span>
        </div>

        {/* Info partageur + équipe */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
        }}>
          {/* Avatar partageur */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px 4px 4px',
            background: 'rgba(102, 126, 234, 0.08)',
            borderRadius: '20px',
          }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 600,
              color: 'white',
            }}>
              {data?.sharedBy?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span style={{ 
              fontSize: '12px', 
              color: '#475569',
              fontWeight: 500,
            }}>
              {data?.sharedBy || 'Utilisateur'}
            </span>
          </div>

          {/* Séparateur */}
          <svg width="4" height="4" viewBox="0 0 4 4" fill="#cbd5e1">
            <circle cx="2" cy="2" r="2"/>
          </svg>

          {/* Équipe */}
          <span style={{ 
            fontSize: '12px', 
            color: '#94a3b8',
          }}>
            {data?.sharedToTeam}
          </span>
        </div>
      </div>

      {/* Style pour l'animation */}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(100%) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}

interface NotificationProviderProps {
  children: React.ReactNode;
  showToasts?: boolean;
}

export function NotificationProvider({ 
  children, 
  showToasts = true 
}: NotificationProviderProps) {
  
  const handleNotification = useCallback((notification: Notification) => {
    if (!showToasts) return;

    switch (notification.type) {
      case 'DOCUMENT_SHARED':
        toast.custom(
          () => (
            <DocumentSharedToast notification={notification} />
          ),
          {
            duration: 5000,
            position: 'top-right',
          }
        );
        break;
      case 'WARNING':
      case 'ERROR':
        toast.error(notification.message, {
          duration: 5000,
          position: 'top-right',
        });
        break;
      default:
        toast(notification.message, {
          duration: 5000,
          position: 'top-right',
        });
    }
  }, [showToasts]);

  const {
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
  } = useNotifications({
    autoConnect: true,
    onNotification: handleNotification,
  });

  const contextValue: NotificationContextValue = {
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

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationProvider;
