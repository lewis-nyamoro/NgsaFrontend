/**
 * @fileoverview Caisse Card Component
 * Display caisse with balance and actions
 */

'use client';

import { Paper, Box, Typography, Chip, IconButton, Avatar } from '@mui/material';
import { AccountBalance, MoreVert, TrendingUp, TrendingDown } from '@mui/icons-material';
import { Caisse, caisseTypeConfig, formatCurrency } from '../types';

// ============================================
// TYPES
// ============================================

export interface CaisseCardProps {
  caisse: Caisse;
  trend?: { value: number; isPositive: boolean };
  onClick?: (caisse: Caisse) => void;
  onMenuOpen?: (event: React.MouseEvent<HTMLElement>, caisse: Caisse) => void;
}

// ============================================
// COMPONENT
// ============================================

export function CaisseCard({ caisse, trend, onClick, onMenuOpen }: CaisseCardProps) {
  const typeConfig = caisseTypeConfig[caisse.type];

  return (
    <Paper
      sx={{
        p: 3,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s',
        '&:hover': onClick ? {
          boxShadow: 3,
          transform: 'translateY(-2px)',
        } : {},
      }}
      onClick={() => onClick?.(caisse)}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              bgcolor: `${typeConfig.color}15`,
              color: typeConfig.color,
            }}
          >
            <AccountBalance />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              {caisse.nom}
            </Typography>
            <Chip
              size="small"
              label={typeConfig.label}
              sx={{
                height: 20,
                fontSize: '0.65rem',
                bgcolor: `${typeConfig.color}15`,
                color: typeConfig.color,
              }}
            />
          </Box>
        </Box>
        {onMenuOpen && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onMenuOpen(e, caisse);
            }}
          >
            <MoreVert fontSize="small" />
          </IconButton>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Solde actuel
        </Typography>
        <Typography variant="h4" fontWeight={700} color={caisse.solde >= 0 ? 'success.main' : 'error.main'}>
          {formatCurrency(caisse.solde, caisse.devise)}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Responsable: {caisse.responsable}
        </Typography>
        {trend && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {trend.isPositive ? (
              <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
            ) : (
              <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />
            )}
            <Typography
              variant="caption"
              color={trend.isPositive ? 'success.main' : 'error.main'}
              fontWeight={600}
            >
              {trend.isPositive ? '+' : ''}{trend.value}%
            </Typography>
          </Box>
        )}
      </Box>

      <Chip
        size="small"
        label={caisse.status === 'active' ? 'Active' : 'Inactive'}
        color={caisse.status === 'active' ? 'success' : 'default'}
        sx={{ mt: 2, height: 20, fontSize: '0.65rem' }}
      />
    </Paper>
  );
}
