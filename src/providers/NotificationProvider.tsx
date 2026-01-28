'use client';

/**
 * @fileoverview Provider global pour les notifications SSE
 * 
 * Gère la connexion SSE et affiche les toasts de notification
 * pour les événements temps réel (partage de documents, etc.)
 */

import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { Snackbar, Box, Typography, IconButton, Avatar, Chip, alpha, Slide } from '@mui/material';
import { Close, InsertDriveFile, AccessTime, Groups } from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import { useSSENotifications } from '@/hooks/useSSENotifications';
import { ShareNotificationData } from '@/services/sseNotificationService';

interface ToastNotification {
  title: string;
  message: string;
  type?: 'success' | 'info' | 'warning' | 'error';
  duration?: number;
}

interface NotificationContextValue {
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  lastNotification: ShareNotificationData | null;
  showToast: (notification: ToastNotification) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
}

// Transition slide depuis la droite
function SlideTransition(props: TransitionProps & { children: React.ReactElement }) {
  return <Slide {...props} direction="left" />;
}

// Formater le timestamp
function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

// Couleur du badge selon le niveau de permission
function getPermissionColor(level: string): 'default' | 'primary' | 'warning' | 'error' {
  switch (level?.toUpperCase()) {
    case 'READ': return 'default';
    case 'WRITE': return 'primary';
    case 'ADMIN': return 'error';
    default: return 'default';
  }
}

// Label de permission en français
function getPermissionLabel(level: string): string {
  switch (level?.toUpperCase()) {
    case 'READ': return 'Lecture';
    case 'WRITE': return 'Écriture';
    case 'ADMIN': return 'Admin';
    default: return level;
  }
}

interface NotificationProviderProps {
  children: React.ReactNode;
  onDocumentShared?: (data: ShareNotificationData) => void;
}

export function NotificationProvider({ children, onDocumentShared }: NotificationProviderProps) {
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [open, setOpen] = useState(false);

  const handleDocumentShared = useCallback((data: ShareNotificationData) => {
    setToast({
      title: 'Nouveau partage',
      message: `${data.sharedBy} a partagé "${data.documentName}" avec ${data.sharedToTeam}`,
      type: 'info',
      duration: 6000,
    });
    setOpen(true);
    onDocumentShared?.(data);
  }, [onDocumentShared]);

  const { isConnected, connect, disconnect, lastNotification } = useSSENotifications({
    autoConnect: true,
    onDocumentShared: handleDocumentShared,
  });

  const showToast = useCallback((notification: ToastNotification) => {
    setToast(notification);
    setOpen(true);
  }, []);

  const handleClose = useCallback((_?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') return;
    setOpen(false);
  }, []);

  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  const contextValue: NotificationContextValue = {
    isConnected,
    connect,
    disconnect,
    lastNotification,
    showToast,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}

      <Snackbar
        open={open}
        autoHideDuration={toast?.duration || 6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        TransitionComponent={SlideTransition}
        sx={{ mt: 8 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minWidth: 360,
            maxWidth: 420,
            bgcolor: 'background.paper',
            borderRadius: 3,
            boxShadow: '0 10px 40px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.08)',
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
          }}
        >
          {/* Header avec gradient subtil */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1.5,
              background: (theme) => 
                `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.primary.light, 0.04)} 100%)`,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  animation: 'pulse 2s infinite',
                  '@keyframes pulse': {
                    '0%': { opacity: 1 },
                    '50%': { opacity: 0.5 },
                    '100%': { opacity: 1 },
                  },
                }}
              />
              <Typography variant="caption" fontWeight={600} color="primary.main" textTransform="uppercase" letterSpacing={0.5}>
                {toast?.title || 'Notification'}
              </Typography>
            </Box>
            <IconButton 
              size="small" 
              onClick={handleClose}
              sx={{ 
                width: 28,
                height: 28,
                color: 'text.secondary',
                '&:hover': { 
                  bgcolor: alpha('#000', 0.04),
                },
              }}
            >
              <Close sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>

          {/* Contenu principal */}
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              {/* Icône document */}
              <Avatar
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                }}
              >
                <InsertDriveFile />
              </Avatar>

              {/* Informations */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                {/* Nom du document */}
                <Typography 
                  variant="subtitle2" 
                  fontWeight={600}
                  sx={{ 
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    mb: 0.5,
                  }}
                >
                  {lastNotification?.documentName || 'Document'}
                </Typography>

                {/* Message */}
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ 
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    lineHeight: 1.4,
                  }}
                >
                  Partagé par <strong>{lastNotification?.sharedBy}</strong>
                </Typography>
              </Box>
            </Box>

            {/* Métadonnées */}
            {lastNotification && (
              <Box 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  mt: 2,
                  pt: 1.5,
                  borderTop: '1px dashed',
                  borderColor: 'divider',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* Équipe */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Groups sx={{ fontSize: 16, color: 'text.disabled' }} />
                    <Typography variant="caption" color="text.secondary">
                      {lastNotification.sharedToTeam}
                    </Typography>
                  </Box>

                  {/* Heure */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <AccessTime sx={{ fontSize: 14, color: 'text.disabled' }} />
                    <Typography variant="caption" color="text.disabled">
                      {formatTime(lastNotification.timestamp)}
                    </Typography>
                  </Box>
                </Box>

                {/* Badge permission */}
                <Chip
                  label={getPermissionLabel(lastNotification.permissionLevel)}
                  size="small"
                  color={getPermissionColor(lastNotification.permissionLevel)}
                  sx={{ 
                    height: 22,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                  }}
                />
              </Box>
            )}
          </Box>
        </Box>
      </Snackbar>
    </NotificationContext.Provider>
  );
}
