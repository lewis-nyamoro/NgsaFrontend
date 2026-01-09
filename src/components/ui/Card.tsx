'use client';

import { forwardRef, ReactNode } from 'react';
import {
  Paper,
  PaperProps,
  Box,
  Typography,
  IconButton,
  Skeleton,
  alpha,
  Divider,
} from '@mui/material';
import { MoreVert } from '@mui/icons-material';

// ============================================
// BASE CARD
// ============================================

export interface CardProps extends PaperProps {
  /** Card padding */
  padding?: number | string;
  /** Hover effect */
  hoverable?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Border color */
  borderColor?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  function Card(
    { children, padding = 3, hoverable = false, onClick, borderColor, sx, ...props },
    ref
  ) {
    return (
      <Paper
        ref={ref}
        elevation={0}
        onClick={onClick}
        sx={{
          p: padding,
          border: '1px solid',
          borderColor: borderColor || 'divider',
          borderRadius: 2,
          cursor: onClick || hoverable ? 'pointer' : 'default',
          transition: 'all 0.2s ease',
          ...(hoverable && {
            '&:hover': {
              borderColor: 'primary.main',
              transform: 'translateY(-2px)',
              boxShadow: 2,
            },
          }),
          ...sx,
        }}
        {...props}
      >
        {children}
      </Paper>
    );
  }
);

// ============================================
// CARD WITH HEADER
// ============================================

export interface CardWithHeaderProps extends Omit<CardProps, 'title'> {
  /** Card title */
  title: ReactNode;
  /** Card subtitle */
  subtitle?: ReactNode;
  /** Header action (button, menu, etc.) */
  action?: ReactNode;
  /** Icon to display before title */
  icon?: ReactNode;
  /** Divider between header and content */
  divider?: boolean;
}

export const CardWithHeader = forwardRef<HTMLDivElement, CardWithHeaderProps>(
  function CardWithHeader(
    { title, subtitle, action, icon, divider = false, children, padding = 0, ...props },
    ref
  ) {
    return (
      <Card ref={ref} padding={0} {...props}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            pb: divider ? 2 : 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {icon && (
              <Box sx={{ color: 'primary.main', display: 'flex' }}>
                {icon}
              </Box>
            )}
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
          </Box>
          {action}
        </Box>

        {divider && <Divider />}

        {/* Content */}
        <Box sx={{ p: padding || 2, pt: divider ? 2 : 1 }}>
          {children}
        </Box>
      </Card>
    );
  }
);

// ============================================
// STAT CARD
// ============================================

export interface StatCardProps extends Omit<CardProps, 'title'> {
  /** Stat title/label */
  title: string;
  /** Stat value */
  value: string | number;
  /** Icon */
  icon?: ReactNode;
  /** Icon background color */
  iconBgColor?: string;
  /** Icon color */
  iconColor?: string;
  /** Trend indicator */
  trend?: {
    value: number;
    label?: string;
    isPositive?: boolean;
  };
  /** Loading state */
  loading?: boolean;
}

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  function StatCard(
    {
      title,
      value,
      icon,
      iconBgColor = '#3385F0',
      iconColor,
      trend,
      loading = false,
      ...props
    },
    ref
  ) {
    if (loading) {
      return (
        <Card ref={ref} {...props}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Skeleton variant="circular" width={48} height={48} />
            <Box sx={{ flex: 1 }}>
              <Skeleton width="60%" height={24} />
              <Skeleton width="40%" height={32} />
            </Box>
          </Box>
        </Card>
      );
    }

    return (
      <Card ref={ref} {...props}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {icon && (
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(iconBgColor, 0.1),
                color: iconColor || iconBgColor,
              }}
            >
              {icon}
            </Box>
          )}
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              {value}
            </Typography>
          </Box>
          {trend && (
            <Typography
              variant="body2"
              fontWeight={600}
              sx={{
                color: trend.isPositive ? 'success.main' : 'error.main',
              }}
            >
              {trend.isPositive ? '+' : ''}{trend.value}%
              {trend.label && (
                <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                  {trend.label}
                </Typography>
              )}
            </Typography>
          )}
        </Box>
      </Card>
    );
  }
);

// ============================================
// ACTION CARD
// ============================================

export interface ActionCardProps extends Omit<CardProps, 'title'> {
  /** Card title */
  title: string;
  /** Card description */
  description?: string;
  /** Icon */
  icon?: ReactNode;
  /** Icon background color */
  iconBgColor?: string;
  /** Status badge */
  status?: {
    label: string;
    color: 'success' | 'warning' | 'error' | 'info' | 'default';
  };
}

export const ActionCard = forwardRef<HTMLDivElement, ActionCardProps>(
  function ActionCard(
    { title, description, icon, iconBgColor = '#3385F0', status, onClick, ...props },
    ref
  ) {
    return (
      <Card ref={ref} hoverable onClick={onClick} {...props}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          {icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(iconBgColor, 0.1),
                color: iconBgColor,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" fontWeight={600} noWrap>
              {title}
            </Typography>
            {description && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {description}
              </Typography>
            )}
          </Box>
          {status && (
            <Box
              sx={{
                px: 1,
                py: 0.25,
                borderRadius: 1,
                bgcolor: alpha(
                  status.color === 'success' ? '#099F69' :
                  status.color === 'warning' ? '#F68D2A' :
                  status.color === 'error' ? '#D02241' :
                  status.color === 'info' ? '#3385F0' : '#6B7280',
                  0.1
                ),
                color: status.color === 'success' ? '#099F69' :
                  status.color === 'warning' ? '#F68D2A' :
                  status.color === 'error' ? '#D02241' :
                  status.color === 'info' ? '#3385F0' : '#6B7280',
              }}
            >
              <Typography variant="caption" fontWeight={600}>
                {status.label}
              </Typography>
            </Box>
          )}
        </Box>
      </Card>
    );
  }
);
