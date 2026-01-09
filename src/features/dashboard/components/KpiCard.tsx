/**
 * @fileoverview KPI Card Component
 * Premium KPI display card with trend indicator
 */

'use client';

import { Paper, Box, Avatar, Chip, Typography } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export interface KpiData {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: ReactNode;
  color: string;
  bgColor: string;
  onClick?: () => void;
}

export interface KpiCardProps {
  data: KpiData;
}

// ============================================
// COMPONENT
// ============================================

export function KpiCard({ data }: KpiCardProps) {
  const isPositive = data.change && data.change > 0;
  const isNegative = data.change && data.change < 0;

  return (
    <Paper
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        cursor: data.onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
        },
      }}
      onClick={data.onClick}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Avatar
          sx={{
            width: 48,
            height: 48,
            bgcolor: data.bgColor,
            borderRadius: 2,
          }}
        >
          <Box sx={{ color: data.color }}>{data.icon}</Box>
        </Avatar>
        {data.change !== undefined && (
          <Chip
            size="small"
            icon={
              isPositive ? (
                <TrendingUp sx={{ fontSize: 14 }} />
              ) : isNegative ? (
                <TrendingDown sx={{ fontSize: 14 }} />
              ) : undefined
            }
            label={`${isPositive ? '+' : ''}${data.change}%`}
            sx={{
              bgcolor: isPositive ? 'success.light' : isNegative ? 'error.light' : 'grey.200',
              color: isPositive ? 'success.dark' : isNegative ? 'error.dark' : 'grey.700',
              fontWeight: 600,
              fontSize: '0.75rem',
              '& .MuiChip-icon': {
                color: 'inherit',
              },
            }}
          />
        )}
      </Box>

      <Box>
        <Typography variant="h4" fontWeight={600} sx={{ mb: 0.5 }}>
          {data.value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {data.title}
        </Typography>
        {data.changeLabel && (
          <Typography variant="caption" color="text.secondary">
            {data.changeLabel}
          </Typography>
        )}
      </Box>
    </Paper>
  );
}
