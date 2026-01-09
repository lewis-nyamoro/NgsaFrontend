'use client';

import { ReactNode } from 'react';
import { Paper, Typography, Box, Avatar, SxProps, Theme } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  color?: string;
  bgColor?: string;
  trend?: {
    value: number;
    label?: string;
  };
  subtitle?: string;
  onClick?: () => void;
  sx?: SxProps<Theme>;
}

export function StatCard({
  label,
  value,
  icon,
  color = '#3385F0',
  bgColor = '#EAF3FD',
  trend,
  subtitle,
  onClick,
  sx,
}: StatCardProps) {
  const isPositiveTrend = trend && trend.value >= 0;

  return (
    <Paper
      onClick={onClick}
      sx={{
        p: 2.5,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s',
        '&:hover': onClick ? {
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          transform: 'translateY(-2px)',
        } : {},
        ...sx,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {label}
          </Typography>
          <Typography variant="h4" fontWeight={600} sx={{ color }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
              {isPositiveTrend ? (
                <TrendingUp sx={{ fontSize: 16, color: '#099F69' }} />
              ) : (
                <TrendingDown sx={{ fontSize: 16, color: '#D02241' }} />
              )}
              <Typography
                variant="caption"
                sx={{ color: isPositiveTrend ? '#099F69' : '#D02241', fontWeight: 500 }}
              >
                {isPositiveTrend ? '+' : ''}{trend.value}%
              </Typography>
              {trend.label && (
                <Typography variant="caption" color="text.secondary">
                  {trend.label}
                </Typography>
              )}
            </Box>
          )}
        </Box>
        {icon && (
          <Avatar
            sx={{
              bgcolor: bgColor,
              width: 48,
              height: 48,
            }}
          >
            <Box sx={{ color, display: 'flex' }}>{icon}</Box>
          </Avatar>
        )}
      </Box>
    </Paper>
  );
}
