'use client';

import { ReactNode } from 'react';
import { Box, Typography, Button, SxProps, Theme } from '@mui/material';

export interface PageHeaderAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: PageHeaderAction[];
  children?: ReactNode;
  sx?: SxProps<Theme>;
}

export function PageHeader({
  title,
  subtitle,
  actions = [],
  children,
  sx,
}: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2,
        ...sx,
      }}
    >
      <Box>
        <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        {actions.map((action, index) => (
          <Button
            key={index}
            variant={action.variant || 'contained'}
            color={action.color}
            startIcon={action.icon}
            size="small"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        ))}
        {children}
      </Box>
    </Box>
  );
}
