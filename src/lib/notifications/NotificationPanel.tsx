'use client';

/**
 * @fileoverview Panneau de notifications avec infinite scroll
 * Design iOS 26 style - glassmorphism, coins arrondis, animations fluides
 * Utilise le store Redux pour éviter les rechargements inutiles
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  Box,
  Typography,
  IconButton,
  Popover,
  CircularProgress,
  Divider,
  Chip,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  DoneAll as DoneAllIcon,
  Description as DocumentIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
  DeleteOutline as DeleteIcon,
  DeleteSweep as DeleteAllIcon,
} from '@mui/icons-material';
import { notificationsService } from '@/services/notificationsService';
import type { Notification } from '@/lib/notifications/types';
import {
  setNotifications,
  setNotificationsLoading,
  setNotificationsLoadingMore,
  markAsRead as markAsReadAction,
  markAllAsRead as markAllAsReadAction,
  removeNotification as removeNotificationAction,
  selectNotifications,
  selectNotificationsPagination,
  selectNotificationsLoading,
  selectNotificationsLoadingMore,
  selectNotificationsInitialized,
  selectUnreadCount,
} from '@/store/slices/notificationsSlice';

interface NotificationPanelProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
}

const PAGE_SIZE = 15;

export function NotificationPanel({ anchorEl, open, onClose }: NotificationPanelProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const notifications = useAppSelector(selectNotifications) as Notification[];
  const pagination = useAppSelector(selectNotificationsPagination) as {
    total: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    hasMore: boolean;
  };
  const isLoading = useAppSelector(selectNotificationsLoading) as boolean;
  const isLoadingMore = useAppSelector(selectNotificationsLoadingMore) as boolean;
  const isInitialized = useAppSelector(selectNotificationsInitialized) as boolean;
  const unreadCount = useAppSelector(selectUnreadCount) as number;
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Charger toutes les notifications depuis l'API (lues et non-lues)
  const loadNotifications = useCallback(async (pageNum: number, append = false) => {
    if (isLoading || isLoadingMore) return;
    
    dispatch(append ? setNotificationsLoadingMore(true) : setNotificationsLoading(true));
    
    try {
      // Utiliser getList pour récupérer TOUTES les notifications
      const response = await notificationsService.getList({
        page: pageNum,
        size: PAGE_SIZE,
        channel: 'internal', // Filtrer par canal internal
      });
      
      const data = response.data;
      if (data) {
        // Trier les notifications : non-lues en haut, lues en bas
        const sortedNotifications = [...(data.notifications || [])].sort((a, b) => {
          // D'abord par statut de lecture (non-lues en premier)
          if (a.read !== b.read) {
            return a.read ? 1 : -1;
          }
          // Ensuite par date (plus récentes en premier)
          return new Date(b.sentDate).getTime() - new Date(a.sentDate).getTime();
        });
        
        dispatch(setNotifications({
          notifications: sortedNotifications,
          pagination: {
            total: data.total,
            totalPages: data.totalPages,
            page: data.page,
            size: data.size,
          },
          append,
        }));
      }
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
    } finally {
      dispatch(append ? setNotificationsLoadingMore(false) : setNotificationsLoading(false));
    }
  }, [dispatch, isLoading, isLoadingMore]);

  // Charger au premier affichage si pas encore initialisé
  useEffect(() => {
    if (open && !isInitialized && !isLoading) {
      loadNotifications(0, false);
    }
  }, [open, isInitialized, isLoading, loadNotifications]);

  // Infinite scroll handler
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || isLoading || isLoadingMore || !pagination.hasMore) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const threshold = 100;

    if (scrollHeight - scrollTop - clientHeight < threshold) {
      loadNotifications(pagination.currentPage + 1, true);
    }
  }, [isLoading, isLoadingMore, pagination.hasMore, pagination.currentPage, loadNotifications]);

  // Gérer le clic sur une notification de document
  const handleNotificationClick = async (notification: Notification) => {
    // Marquer comme lue sans fermer le panel
    if (!notification.read) {
      dispatch(markAsReadAction(notification.id));

      try {
        await notificationsService.markAsRead(notification.id);
      } catch (error) {
        console.error('Erreur marquage notification:', error);
      }
    }

    // Rediriger vers le bon onglet si c'est une notification de document
    if (notification.category === 'document') {
      // Ne pas fermer le panneau - l'utilisateur peut le fermer manuellement
      
      // Déterminer l'onglet selon teamId
      const tab = notification.teamId ? 4 : 3; // 4 = Reçus par équipe, 3 = Partagés
      
      // Rediriger vers la page documents avec le bon onglet
      router.push(`/ged/documents?tab=${tab}`);
    }
  };

  // Marquer une notification comme lue (optimistic update)
  const handleMarkAsRead = async (id: string) => {
    // Mise à jour optimiste immédiate
    dispatch(markAsReadAction(id));
    
    try {
      await notificationsService.markAsRead(id);
    } catch (error) {
      console.error('Erreur marquage notification:', error);
      // TODO: Rollback en cas d'erreur si nécessaire
    }
  };

  // Marquer toutes comme lues (optimistic update)
  const handleMarkAllAsRead = async () => {
    // Mise à jour optimiste immédiate
    dispatch(markAllAsReadAction());
    
    try {
      await notificationsService.markAllAsRead();
    } catch (error) {
      console.error('Erreur marquage toutes notifications:', error);
    }
  };

  // Supprimer une notification (optimistic update)
  const handleDeleteNotification = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Éviter de déclencher le markAsRead
    
    // Mise à jour optimiste immédiate
    dispatch(removeNotificationAction(id));
    
    try {
      await notificationsService.delete(id);
    } catch (error) {
      console.error('Erreur suppression notification:', error);
      // Recharger les notifications en cas d'erreur
      loadNotifications(0, false);
    }
  };

  // Supprimer toutes les notifications lues
  const handleClearAllRead = async () => {
    const readNotifications = notifications.filter(n => n.read);
    if (readNotifications.length === 0) return;
    
    const readIds = readNotifications.map(n => n.id);
    
    // Mise à jour optimiste immédiate
    readIds.forEach(id => dispatch(removeNotificationAction(id)));
    
    try {
      await notificationsService.deleteMultiple(readIds);
    } catch (error) {
      console.error('Erreur suppression notifications lues:', error);
      // Recharger les notifications en cas d'erreur
      loadNotifications(0, false);
    }
  };

  // Icône selon le type
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <WarningIcon sx={{ color: theme.palette.warning.main, fontSize: 20 }} />;
      case 'error':
        return <ErrorIcon sx={{ color: theme.palette.error.main, fontSize: 20 }} />;
      case 'success':
        return <SuccessIcon sx={{ color: theme.palette.success.main, fontSize: 20 }} />;
      default:
        return <InfoIcon sx={{ color: theme.palette.primary.main, fontSize: 20 }} />;
    }
  };

  // Icône selon la catégorie
  const getCategoryIcon = (category: string) => {
    if (category === 'document_share') {
      return <DocumentIcon sx={{ color: theme.palette.primary.main, fontSize: 20 }} />;
    }
    return null;
  };

  // Formater la date relative
  const formatRelativeDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days}j`;
    
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short' 
    });
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100vw', sm: 420, md: 450 },
            maxWidth: '100%',
            maxHeight: { xs: '100vh', sm: 580, md: 620 },
            borderRadius: { xs: 0, sm: '20px' },
            overflow: 'hidden',
            background: isDark
              ? alpha(theme.palette.background.paper, 0.97)
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            boxShadow: isDark
              ? '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)'
              : '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
            mt: { xs: 0, sm: 1 },
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 2,
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
          background: isDark
            ? `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 1)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`
            : 'linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(250,250,252,1) 100%)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography
            sx={{
              fontSize: '18px',
              fontWeight: 700,
              color: theme.palette.text.primary,
              letterSpacing: '-0.02em',
            }}
          >
            Notifications
          </Typography>
          {unreadCount > 0 && (
            <Chip
              label={unreadCount}
              size="small"
              sx={{
                height: 22,
                minWidth: 22,
                fontSize: '12px',
                fontWeight: 600,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                color: 'white',
                '& .MuiChip-label': { px: 1 },
              }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {unreadCount > 0 && (
            <IconButton
              size="small"
              onClick={handleMarkAllAsRead}
              sx={{
                color: theme.palette.primary.main,
                '&:hover': { background: alpha(theme.palette.primary.main, 0.1) },
              }}
              title="Tout marquer comme lu"
            >
              <DoneAllIcon sx={{ fontSize: 20 }} />
            </IconButton>
          )}
          {notifications.some(n => n.read) && (
            <IconButton
              size="small"
              onClick={handleClearAllRead}
              sx={{
                color: theme.palette.error.main,
                '&:hover': { background: alpha(theme.palette.error.main, 0.1) },
              }}
              title="Supprimer les notifications lues"
            >
              <DeleteAllIcon sx={{ fontSize: 20 }} />
            </IconButton>
          )}
          <IconButton
            size="small"
            onClick={onClose}
            sx={{
              color: theme.palette.text.disabled,
              '&:hover': { background: alpha(theme.palette.text.primary, 0.05) },
            }}
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      </Box>

      {/* Notifications list avec infinite scroll */}
      <Box
        ref={scrollContainerRef}
        onScroll={handleScroll}
        sx={{
          maxHeight: { xs: 'calc(100vh - 80px)', sm: 480, md: 520 },
          overflowY: 'auto',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
            borderRadius: 3,
          },
        }}
      >
        {!isInitialized && isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={32} sx={{ color: theme.palette.primary.main }} />
          </Box>
        ) : notifications.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 6,
              color: theme.palette.text.disabled,
            }}
          >
            <InfoIcon sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
            <Typography sx={{ fontSize: '14px' }}>
              Aucune notification
            </Typography>
          </Box>
        ) : (
          <>
            {/* Section des notifications non-lues */}
            {notifications.some(n => !n.read) && (
              <Box sx={{ mb: 1 }}>
                <Typography
                  sx={{
                    px: 2.5,
                    py: 1.5,
                    fontSize: '12px',
                    fontWeight: 600,
                    color: theme.palette.primary.main,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    background: alpha(theme.palette.primary.main, 0.05),
                    borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  }}
                >
                  Non lues ({notifications.filter(n => !n.read).length})
                </Typography>
              </Box>
            )}
            
            {notifications.map((notification, index) => {
              // Vérifier si on doit afficher le séparateur "Lues"
              const isFirstRead = !notification.read === false && 
                (index === 0 || !notifications[index - 1].read === true);
              
              return (
              <React.Fragment key={notification.id}>
                {/* Section des notifications lues */}
                {isFirstRead && (
                  <Box sx={{ mt: 2, mb: 1 }}>
                    <Typography
                      sx={{
                        px: 2.5,
                        py: 1.5,
                        fontSize: '12px',
                        fontWeight: 600,
                        color: theme.palette.text.disabled,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        background: alpha(theme.palette.text.disabled, 0.05),
                        borderBottom: `1px solid ${alpha(theme.palette.text.disabled, 0.1)}`,
                      }}
                    >
                      Lues ({notifications.filter(n => n.read).length})
                    </Typography>
                  </Box>
                )}
                <Box
                  onClick={() => handleNotificationClick(notification)}
                  sx={{
                    display: 'flex',
                    gap: { xs: 1, sm: 1.5 },
                    px: { xs: 2, sm: 2.5 },
                    py: { xs: 1.5, sm: 2 },
                    cursor: 'pointer',
                    background: notification.read 
                      ? 'transparent' 
                      : `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, transparent 100%)`,
                    transition: 'all 0.2s ease',
                    opacity: notification.read ? 0.7 : 1,
                    '&:hover': {
                      background: notification.read
                        ? alpha(theme.palette.text.primary, 0.02)
                        : alpha(theme.palette.primary.main, 0.08),
                      opacity: 1,
                    },
                  }}
                >
                  {/* Icône */}
                  <Box
                    sx={{
                      width: { xs: 36, sm: 40 },
                      height: { xs: 36, sm: 40 },
                      borderRadius: '12px',
                      background: notification.category === 'document_share'
                        ? `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`
                        : notification.type === 'warning'
                        ? `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`
                        : notification.type === 'error'
                        ? `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`
                        : notification.type === 'success'
                        ? `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`
                        : `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {notification.category === 'document_share' ? (
                      <DocumentIcon sx={{ color: 'white', fontSize: 20 }} />
                    ) : (
                      React.cloneElement(getTypeIcon(notification.type), {
                        sx: { color: 'white', fontSize: 20 },
                      })
                    )}
                  </Box>

                  {/* Contenu */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                      <Typography
                        sx={{
                          fontSize: { xs: '13px', sm: '14px' },
                          fontWeight: notification.read ? 500 : 600,
                          color: notification.read ? theme.palette.text.secondary : theme.palette.text.primary,
                          lineHeight: 1.3,
                          flex: 1,
                        }}
                      >
                        {notification.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        {!notification.read && (
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                            }}
                          />
                        )}
                        <IconButton
                          size="small"
                          onClick={(e) => handleDeleteNotification(e, notification.id)}
                          sx={{
                            opacity: 0,
                            transition: 'opacity 0.2s',
                            p: 0.5,
                            color: theme.palette.text.disabled,
                            '.MuiBox-root:hover &': { opacity: 1 },
                            '&:hover': { color: theme.palette.error.main, background: alpha(theme.palette.error.main, 0.1) },
                          }}
                          title="Supprimer"
                        >
                          <DeleteIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    </Box>
                    
                    <Typography
                      sx={{
                        fontSize: { xs: '12px', sm: '13px' },
                        color: notification.read ? theme.palette.text.disabled : theme.palette.text.secondary,
                        mt: 0.5,
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {notification.message}
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                      <Typography
                        sx={{
                          fontSize: '12px',
                          color: theme.palette.text.disabled,
                        }}
                      >
                        {formatRelativeDate(notification.sentDate)}
                      </Typography>
                      {notification.departmentName && (
                        <>
                          <Box
                            sx={{
                              width: 3,
                              height: 3,
                              borderRadius: '50%',
                              background: theme.palette.divider,
                            }}
                          />
                          <Typography
                            sx={{
                              fontSize: '12px',
                              color: theme.palette.text.disabled,
                            }}
                          >
                            {notification.departmentName}
                          </Typography>
                        </>
                      )}
                    </Box>
                  </Box>
                </Box>
                {index < notifications.length - 1 && (
                  <Divider sx={{ mx: 2.5, borderColor: alpha(theme.palette.divider, 0.5) }} />
                )}
              </React.Fragment>
            );
            })}

            {/* Loading indicator pour infinite scroll */}
            {isLoadingMore && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} sx={{ color: theme.palette.primary.main }} />
              </Box>
            )}

            {/* Message fin de liste */}
            {!pagination.hasMore && notifications.length > 0 && (
              <Box
                sx={{
                  textAlign: 'center',
                  py: 3,
                  px: 2,
                }}
              >
                <Divider sx={{ mb: 2, borderColor: alpha(theme.palette.divider, 0.5) }} />
                <Typography
                  sx={{
                    fontSize: '12px',
                    color: theme.palette.text.disabled,
                    fontStyle: 'italic',
                  }}
                >
                  ✓ Toutes les notifications chargées
                </Typography>
              </Box>
            )}
          </>
        )}
      </Box>
    </Popover>
  );
}

export default NotificationPanel;
