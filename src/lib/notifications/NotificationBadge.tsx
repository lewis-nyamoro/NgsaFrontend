'use client';

/**
 * @fileoverview Badge de notification avec panneau dropdown et infinite scroll
 */

import React, { useState } from 'react';
import { Badge, IconButton, Tooltip } from '@mui/material';
import { Notifications as NotificationsIcon } from '@mui/icons-material';
import { useNotifications } from './NotificationContext';
import { NotificationPanel } from './NotificationPanel';

interface NotificationBadgeProps {
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  max?: number;
}

export function NotificationBadge({ 
  color = 'error',
  max = 99 
}: NotificationBadgeProps) {
  const { unreadCount, isConnected, connectionState,  } = useNotifications();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  const getTooltipTitle = () => {
    if (open) return '';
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
    <>
      <Tooltip title={getTooltipTitle()}>
        <IconButton
          onClick={handleClick}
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

      <NotificationPanel
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      />
    </>
  );
}

export default NotificationBadge;
