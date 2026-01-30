'use client';

/**
 * @fileoverview Panneau de notifications avec infinite scroll
 * Design iOS 26 style - glassmorphism, coins arrondis, animations fluides
 * Utilise le store Redux pour éviter les rechargements inutiles
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  IconButton,
  Popover,
  CircularProgress,
  Divider,
  Chip,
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
import {
  setNotifications,
  setNotificationsLoading,
  setNotificationsLoadingMore,
  markAsRead as markAsReadAction,
  markAllAsRead as markAllAsReadAction,
  removeNotification as removeNotificationAction,
  clearNotifications as clearNotificationsAction,
  selectNotifications,
  selectNotificationsPagination,
  selectNotificationsLoading,
  selectNotificationsLoadingMore,
  selectNotificationsInitialized,
  selectUnreadCount,
} from '@/store/slices/notificationsSlice';
import type { AppDispatch } from '@/store';

interface NotificationPanelProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
}

const PAGE_SIZE = 15;

export function NotificationPanel({ anchorEl, open, onClose }: NotificationPanelProps) {
  const dispatch = useDispatch<AppDispatch>();
  const notifications = useSelector(selectNotifications);
  const pagination = useSelector(selectNotificationsPagination);
  const isLoading = useSelector(selectNotificationsLoading);
  const isLoadingMore = useSelector(selectNotificationsLoadingMore);
  const isInitialized = useSelector(selectNotificationsInitialized);
  const unreadCount = useSelector(selectUnreadCount);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Charger les notifications non lues depuis l'API
  const loadNotifications = useCallback(async (pageNum: number, append = false) => {
    if (isLoading || isLoadingMore) return;
    
    dispatch(append ? setNotificationsLoadingMore(true) : setNotificationsLoading(true));
    
    try {
      // Utiliser getUnread pour récupérer les notifications non lues en priorité
      const response = await notificationsService.getUnread({
        page: pageNum,
        size: PAGE_SIZE,
      });
      
      const data = response.data;
      if (data) {
        dispatch(setNotifications({
          notifications: data.notifications || [],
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
        return <WarningIcon sx={{ color: '#f59e0b', fontSize: 20 }} />;
      case 'error':
        return <ErrorIcon sx={{ color: '#ef4444', fontSize: 20 }} />;
      case 'success':
        return <SuccessIcon sx={{ color: '#10b981', fontSize: 20 }} />;
      default:
        return <InfoIcon sx={{ color: '#3b82f6', fontSize: 20 }} />;
    }
  };

  // Icône selon la catégorie
  const getCategoryIcon = (category: string) => {
    if (category === 'document_share') {
      return <DocumentIcon sx={{ color: '#8b5cf6', fontSize: 20 }} />;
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
            width: 400,
            maxHeight: 520,
            borderRadius: '20px',
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
            mt: 1,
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
          borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
          background: 'linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(250,250,252,1) 100%)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography
            sx={{
              fontSize: '18px',
              fontWeight: 700,
              color: '#1a1a2e',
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
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
                color: '#667eea',
                '&:hover': { background: 'rgba(102, 126, 234, 0.1)' },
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
                color: '#ef4444',
                '&:hover': { background: 'rgba(239, 68, 68, 0.1)' },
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
              color: '#94a3b8',
              '&:hover': { background: 'rgba(0, 0, 0, 0.05)' },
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
          maxHeight: 420,
          overflowY: 'auto',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(0, 0, 0, 0.1)',
            borderRadius: 3,
          },
        }}
      >
        {!isInitialized && isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={32} sx={{ color: '#667eea' }} />
          </Box>
        ) : notifications.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 6,
              color: '#94a3b8',
            }}
          >
            <InfoIcon sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
            <Typography sx={{ fontSize: '14px' }}>
              Aucune notification
            </Typography>
          </Box>
        ) : (
          <>
            {notifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <Box
                  onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    px: 2.5,
                    py: 2,
                    cursor: notification.read ? 'default' : 'pointer',
                    background: notification.read 
                      ? 'transparent' 
                      : 'linear-gradient(90deg, rgba(102, 126, 234, 0.05) 0%, transparent 100%)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      background: notification.read
                        ? 'rgba(0, 0, 0, 0.02)'
                        : 'rgba(102, 126, 234, 0.08)',
                    },
                  }}
                >
                  {/* Icône */}
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '12px',
                      background: notification.category === 'document_share'
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : notification.type === 'warning'
                        ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                        : notification.type === 'error'
                        ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                        : notification.type === 'success'
                        ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                        : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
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
                          fontSize: '14px',
                          fontWeight: notification.read ? 500 : 600,
                          color: '#1a1a2e',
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
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
                            color: '#94a3b8',
                            '.MuiBox-root:hover &': { opacity: 1 },
                            '&:hover': { color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' },
                          }}
                          title="Supprimer"
                        >
                          <DeleteIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    </Box>
                    
                    <Typography
                      sx={{
                        fontSize: '13px',
                        color: '#64748b',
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
                          color: '#94a3b8',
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
                              background: '#cbd5e1',
                            }}
                          />
                          <Typography
                            sx={{
                              fontSize: '12px',
                              color: '#94a3b8',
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
                  <Divider sx={{ mx: 2.5, borderColor: 'rgba(0, 0, 0, 0.04)' }} />
                )}
              </React.Fragment>
            ))}

            {/* Loading indicator pour infinite scroll */}
            {isLoadingMore && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} sx={{ color: '#667eea' }} />
              </Box>
            )}

            {/* Message fin de liste */}
            {!pagination.hasMore && notifications.length > 0 && (
              <Typography
                sx={{
                  textAlign: 'center',
                  py: 2,
                  fontSize: '12px',
                  color: '#94a3b8',
                }}
              >
                Toutes les notifications chargées
              </Typography>
            )}
          </>
        )}
      </Box>
    </Popover>
  );
}

export default NotificationPanel;
