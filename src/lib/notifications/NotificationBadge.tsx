'use client';

/**
 * @fileoverview Badge de notification avec compteur pour la navbar
 */

import React from 'react';
import { Badge, IconButton, Tooltip } from '@mui/material';
import { Notifications as NotificationsIcon } from '@mui/icons-material';
import { useNotifications } from './NotificationContext';

interface NotificationBadgeProps {
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  max?: number;
}

export function NotificationBadge({ 
  onClick, 
  color = 'error',
  max = 99 
}: NotificationBadgeProps) {
  const { unreadCount, isConnected, connectionState } = useNotifications();

  const getTooltipTitle = () => {
    if (!isConnected) {
      return connectionState === 'connecting' 
        ? 'Connexion en cours...' 
        : 'Notifications déconnectées';
    }
    if (unreadCount === 0) {
      return 'Aucune notification';
    }
    return `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`;
  };

  return (
    <Tooltip title={getTooltipTitle()}>
      <IconButton
        onClick={onClick}
        sx={{
          color: isConnected ? 'inherit' : 'text.disabled',
        }}
      >
        <Badge 
          badgeContent={unreadCount} 
          color={color}
          max={max}
          invisible={unreadCount === 0}
        >
          <NotificationsIcon />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}

export default NotificationBadge;
