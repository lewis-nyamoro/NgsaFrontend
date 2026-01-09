'use client';

import { ReactNode } from 'react';
import { Paper, Typography, Box, Avatar, SxProps, Theme } from '@mui/material';

export interface InfoCardProps {
  icon: ReactNode;
  label: string;
  value: string | ReactNode;
  iconBgColor?: string;
  iconColor?: string;
  sx?: SxProps<Theme>;
}

export function InfoCard({
  icon,
  label,
  value,
  iconBgColor = '#EAF3FD',
  iconColor = '#3385F0',
  sx,
}: InfoCardProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ...sx }}>
      <Avatar sx={{ bgcolor: iconBgColor, width: 40, height: 40 }}>
        <Box sx={{ color: iconColor, display: 'flex' }}>{icon}</Box>
      </Avatar>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        {typeof value === 'string' ? (
          <Typography variant="body2" fontWeight={500}>
            {value}
          </Typography>
        ) : (
          value
        )}
      </Box>
    </Box>
  );
}
