/**
 * @fileoverview Stats Grid Component
 * Reusable grid of stat cards
 */

'use client';

import { Box, Paper, Typography, Avatar, Skeleton } from '@mui/material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export interface StatItem {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export interface StatsGridProps {
  stats: StatItem[];
  columns?: { xs?: number; sm?: number; md?: number; lg?: number };
  isLoading?: boolean;
}

// ============================================
// COMPONENT
// ============================================

export function StatsGrid({ 
  stats, 
  columns = { xs: 2, md: 4 },
  isLoading = false 
}: StatsGridProps) {
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: `repeat(${columns.xs || 2}, 1fr)`,
            sm: `repeat(${columns.sm || columns.xs || 2}, 1fr)`,
            md: `repeat(${columns.md || 4}, 1fr)`,
            lg: `repeat(${columns.lg || columns.md || 4}, 1fr)`,
          },
          gap: 2,
          mb: 3,
        }}
      >
        {[1, 2, 3, 4].map((i) => (
          <Paper key={i} sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Box flex={1}>
                <Skeleton variant="text" width="60%" height={32} />
                <Skeleton variant="text" width="80%" height={20} />
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: `repeat(${columns.xs || 2}, 1fr)`,
          sm: `repeat(${columns.sm || columns.xs || 2}, 1fr)`,
          md: `repeat(${columns.md || 4}, 1fr)`,
          lg: `repeat(${columns.lg || columns.md || 4}, 1fr)`,
        },
        gap: 2,
        mb: 3,
      }}
    >
      {stats.map((stat, index) => (
        <Paper
          key={index}
          sx={{
            p: 2.5,
            cursor: stat.onClick ? 'pointer' : 'default',
            transition: 'all 0.2s',
            '&:hover': stat.onClick ? {
              boxShadow: 3,
              transform: 'translateY(-2px)',
            } : {},
          }}
          onClick={stat.onClick}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: `${stat.color}15`, color: stat.color }}>
              {stat.icon}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {stat.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stat.label}
              </Typography>
              {stat.trend && (
                <Typography
                  variant="caption"
                  color={stat.trend.isPositive ? 'success.main' : 'error.main'}
                >
                  {stat.trend.isPositive ? '+' : ''}{stat.trend.value}%
                </Typography>
              )}
            </Box>
          </Box>
        </Paper>
      ))}
    </Box>
  );
}
