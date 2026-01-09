/**
 * @fileoverview Finance Stats Card Component
 * Display financial statistics
 */

'use client';

import { Paper, Box, Typography, Stack } from '@mui/material';
import { TrendingUp, TrendingDown, AccountBalance } from '@mui/icons-material';
import { formatCurrency } from '../types';

// ============================================
// TYPES
// ============================================

export interface FinanceStatsData {
  totalEntrees: number;
  totalSorties: number;
  soldeGlobal: number;
  devise: string;
  trendsEntrees?: number;
  trendsSorties?: number;
}

export interface FinanceStatsCardProps {
  data: FinanceStatsData;
}

// ============================================
// COMPONENT
// ============================================

export function FinanceStatsCard({ data }: FinanceStatsCardProps) {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
        Résumé financier
      </Typography>

      <Stack spacing={3}>
        {/* Entrées */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'success.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrendingUp sx={{ color: 'success.main' }} />
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Total entrées
              </Typography>
              <Typography variant="h6" fontWeight={600} color="success.main">
                {formatCurrency(data.totalEntrees, data.devise)}
              </Typography>
            </Box>
          </Box>
          {data.trendsEntrees !== undefined && (
            <Typography
              variant="body2"
              color={data.trendsEntrees >= 0 ? 'success.main' : 'error.main'}
              fontWeight={600}
            >
              {data.trendsEntrees >= 0 ? '+' : ''}{data.trendsEntrees}%
            </Typography>
          )}
        </Box>

        {/* Sorties */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'error.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrendingDown sx={{ color: 'error.main' }} />
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Total sorties
              </Typography>
              <Typography variant="h6" fontWeight={600} color="error.main">
                {formatCurrency(data.totalSorties, data.devise)}
              </Typography>
            </Box>
          </Box>
          {data.trendsSorties !== undefined && (
            <Typography
              variant="body2"
              color={data.trendsSorties <= 0 ? 'success.main' : 'error.main'}
              fontWeight={600}
            >
              {data.trendsSorties >= 0 ? '+' : ''}{data.trendsSorties}%
            </Typography>
          )}
        </Box>

        {/* Solde */}
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: data.soldeGlobal >= 0 ? 'success.light' : 'error.light',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AccountBalance sx={{ color: data.soldeGlobal >= 0 ? 'success.main' : 'error.main' }} />
            <Box>
              <Typography variant="caption" color="text.secondary">
                Solde global
              </Typography>
              <Typography
                variant="h5"
                fontWeight={700}
                color={data.soldeGlobal >= 0 ? 'success.main' : 'error.main'}
              >
                {formatCurrency(data.soldeGlobal, data.devise)}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
