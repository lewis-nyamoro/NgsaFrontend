/**
 * @fileoverview Page Header Component
 * Reusable header with title, description and actions
 */

'use client';

import { Box, Typography, Button, Stack, Tooltip } from '@mui/material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export interface PageHeaderAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: 'text' | 'outlined' | 'contained';
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
  disabled?: boolean;
  loading?:  boolean;
  tooltip?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: PageHeaderAction[];
  children?: ReactNode;
  loading?:  boolean;
}

// ============================================
// COMPONENT
// ============================================

export function PageHeader({ title, description, actions, loading, children }: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2,
      }}
    >
      <Box>
        <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
        {children}
      </Box>

      {actions && actions.length > 0 && (
        <Stack direction="row" spacing={2}>
          {actions.map((action, index) => {
            const button = (
              <Button
                key={index}
                loading={loading}
                variant={action.variant || 'outlined'}
                color={action.color || 'primary'}
                startIcon={action.icon}
                onClick={action.onClick}
                disabled={action.disabled}
                size="small"
              >
                {action.label}
              </Button>
            );
            return action.tooltip ? (
              <Tooltip key={index} title={action.tooltip} arrow placement="bottom">
                {button}
              </Tooltip>
            ) : button;
          })}
        </Stack>
      )}
    </Box>
  );
}
