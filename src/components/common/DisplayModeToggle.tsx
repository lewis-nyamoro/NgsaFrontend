/**
 * @fileoverview Display Mode Toggle Component
 * Elegant toggle switch between "Complet" and "Essentiel" modes
 * Designed with premium UI/UX in mind
 */

'use client';

import { Box, Tooltip, Typography, alpha, useTheme } from '@mui/material';
import { ViewCompact, ViewAgenda } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleDisplayMode, selectDisplayMode } from '@/store/slices/uiSlice';

// ============================================
// COMPONENT
// ============================================

export default function DisplayModeToggle() {
  const dispatch = useAppDispatch();
  const displayMode = useAppSelector(selectDisplayMode);
  const theme = useTheme();
  const isEssential = displayMode === 'essential';
  const successColor = theme.palette.success.main;
  const primaryColor = theme.palette.primary.main;

  const handleToggle = () => {
    dispatch(toggleDisplayMode());
  };

  return (
    <Tooltip 
      title={
        <Box sx={{ textAlign: 'center', py: 0.5, px: 1 }}>
          <Typography variant="body2" fontWeight={600}>
            {isEssential ? '🎯 Mode Essentiel' : '📊 Mode Complet'}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.9, display: 'block', mt: 0.5 }}>
            {isEssential 
              ? 'Affichage simplifié • Données clés uniquement' 
              : 'Affichage détaillé • Toutes les fonctionnalités'}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 0.5 }}>
            Cliquez pour basculer
          </Typography>
        </Box>
      }
      arrow
      placement="bottom"
    >
      <Box
        onClick={handleToggle}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          py: 0.75,
          borderRadius: 2.5,
          cursor: 'pointer',
          bgcolor: isEssential 
            ? alpha(successColor, 0.1) 
            : alpha(primaryColor, 0.08),
          border: '1px solid',
          borderColor: isEssential 
            ? alpha(successColor, 0.3) 
            : alpha(primaryColor, 0.2),
          transition: 'all 0.25s ease-in-out',
          '&:hover': {
            bgcolor: isEssential 
              ? alpha(successColor, 0.15) 
              : alpha(primaryColor, 0.12),
            borderColor: isEssential 
              ? alpha(successColor, 0.4) 
              : alpha(primaryColor, 0.3),
            transform: 'scale(1.02)',
            boxShadow: `0 4px 12px ${alpha(isEssential ? successColor : primaryColor, 0.2)}`,
          },
          '&:active': {
            transform: 'scale(0.98)',
          },
        }}
      >
        {/* Toggle Track */}
        <Box
          sx={{
            position: 'relative',
            width: 44,
            height: 24,
            borderRadius: 12,
            bgcolor: isEssential ? successColor : primaryColor,
            transition: 'background-color 0.3s ease',
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.15)',
          }}
        >
          {/* Toggle Thumb */}
          <Box
            sx={{
              position: 'absolute',
              top: 2,
              left: isEssential ? 22 : 2,
              width: 20,
              height: 20,
              borderRadius: '50%',
              bgcolor: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            {isEssential ? (
              <ViewCompact sx={{ fontSize: 12, color: successColor }} />
            ) : (
              <ViewAgenda sx={{ fontSize: 12, color: primaryColor }} />
            )}
          </Box>
        </Box>

        {/* Label */}
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: isEssential ? successColor : primaryColor,
            minWidth: 55,
            transition: 'color 0.2s ease',
            userSelect: 'none',
            letterSpacing: '0.02em',
          }}
        >
          {isEssential ? 'Essentiel' : 'Complet'}
        </Typography>
      </Box>
    </Tooltip>
  );
}
