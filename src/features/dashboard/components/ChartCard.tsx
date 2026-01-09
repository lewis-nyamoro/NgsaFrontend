/**
 * @fileoverview Chart Card Component
 * Reusable card wrapper for charts
 */

'use client';

import { Paper, Box, Typography, IconButton } from '@mui/material';
import { MoreVert } from '@mui/icons-material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  height?: number | string;
}

// ============================================
// COMPONENT
// ============================================

export function ChartCard({ title, subtitle, children, action, height = '100%' }: ChartCardProps) {
  return (
    <Paper sx={{ p: 3, height }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {action || (
          <IconButton size="small">
            <MoreVert fontSize="small" />
          </IconButton>
        )}
      </Box>
      {children}
    </Paper>
  );
}
