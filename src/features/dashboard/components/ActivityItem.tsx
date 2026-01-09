/**
 * @fileoverview Activity Item Component
 * Display activity/notification item
 */

'use client';

import { Box, Typography, Avatar } from '@mui/material';
import { CheckCircle, People, Email, Warning, Event } from '@mui/icons-material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export type ActivityType = 'task' | 'meeting' | 'mail' | 'alert' | 'event';

export interface ActivityData {
  id: string | number;
  title: string;
  time: string;
  type: ActivityType;
  user?: string;
  description?: string;
  onClick?: () => void;
}

export interface ActivityItemProps {
  activity: ActivityData;
}

// ============================================
// HELPERS
// ============================================

const typeConfig: Record<ActivityType, { icon: ReactNode; color: string }> = {
  task: { icon: <CheckCircle sx={{ fontSize: 18 }} />, color: 'success.main' },
  meeting: { icon: <People sx={{ fontSize: 18 }} />, color: 'info.main' },
  mail: { icon: <Email sx={{ fontSize: 18 }} />, color: 'primary.main' },
  alert: { icon: <Warning sx={{ fontSize: 18 }} />, color: 'warning.main' },
  event: { icon: <Event sx={{ fontSize: 18 }} />, color: 'secondary.main' },
};

// ============================================
// COMPONENT
// ============================================

export function ActivityItem({ activity }: ActivityItemProps) {
  const config = typeConfig[activity.type] || typeConfig.task;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        cursor: activity.onClick ? 'pointer' : 'default',
        '&:last-child': { borderBottom: 'none' },
        '&:hover': activity.onClick ? { bgcolor: 'grey.50' } : {},
        transition: 'background-color 0.2s',
        px: 1,
        mx: -1,
        borderRadius: 1,
      }}
      onClick={activity.onClick}
    >
      <Avatar
        sx={{
          width: 36,
          height: 36,
          bgcolor: `${config.color}15`,
          color: config.color,
        }}
      >
        {config.icon}
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" fontWeight={500} noWrap>
          {activity.title}
        </Typography>
        {activity.description && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {activity.description}
          </Typography>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" color="text.secondary">
            {activity.time}
          </Typography>
          {activity.user && (
            <>
              <Typography variant="caption" color="text.secondary">•</Typography>
              <Typography variant="caption" color="text.secondary">
                {activity.user}
              </Typography>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}
