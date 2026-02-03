/**
 * @fileoverview Composant de boutons de navigation (retour/suivant)
 * Affiche des flèches pour naviguer dans l'historique du navigateur
 */

import React from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useNavigationHistory } from '@/hooks/useNavigationHistory';

interface NavigationButtonsProps {
  variant?: 'default' | 'compact';
  showLabels?: boolean;
}

export const NavigationButtons: React.FC<NavigationButtonsProps> = ({
  variant = 'default',
  showLabels = false,
}) => {
  const { canGoBack, goBack, goForward } = useNavigationHistory();

  const iconSize = variant === 'compact' ? 'small' : 'medium';

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 0.5,
        alignItems: 'center',
      }}
    >
      {/* Bouton Retour */}
      <Tooltip title="Retour" arrow>
        <span>
          <IconButton
            onClick={goBack}
            disabled={!canGoBack}
            size={iconSize}
            sx={{
              color: 'text.primary',
              '&:hover': {
                bgcolor: 'action.hover',
              },
              '&.Mui-disabled': {
                color: 'action.disabled',
              },
            }}
          >
            <ArrowBackIcon fontSize={iconSize} />
          </IconButton>
        </span>
      </Tooltip>

      {/* Bouton Suivant */}
      <Tooltip title="Suivant" arrow>
        <span>
          <IconButton
            onClick={goForward}
            disabled={true} // Next.js ne supporte pas nativement forward
            size={iconSize}
            sx={{
              color: 'text.primary',
              '&:hover': {
                bgcolor: 'action.hover',
              },
              '&.Mui-disabled': {
                color: 'action.disabled',
              },
            }}
          >
            <ArrowForwardIcon fontSize={iconSize} />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
};
