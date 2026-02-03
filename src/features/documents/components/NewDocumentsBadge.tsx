/**
 * @fileoverview Badge pour afficher le nombre de nouveaux documents
 * Utilisé dans les tabs pour indiquer la présence de nouveaux documents non vus
 */

'use client';

import React from 'react';
import { Badge, BadgeProps } from '@mui/material';
import { alpha } from '@mui/material/styles';

// ============================================
// TYPES
// ============================================

export interface NewDocumentsBadgeProps {
  /** Nombre de nouveaux documents */
  count: number;
  /** Contenu du badge (texte du tab) */
  children: React.ReactNode;
  /** Couleur du badge */
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  /** Afficher le badge même si count = 0 */
  showZero?: boolean;
  /** Props additionnelles pour le Badge MUI */
  badgeProps?: Partial<BadgeProps>;
}

// ============================================
// COMPOSANT
// ============================================

export function NewDocumentsBadge({
  count,
  children,
  color = 'success',
  showZero = false,
  badgeProps,
}: NewDocumentsBadgeProps) {
  return (
    <Badge
      badgeContent={count}
      color={color}
      invisible={count === 0 && !showZero}
      max={99}
      sx={{
        '& .MuiBadge-badge': {
          bgcolor: '#10b981',
          color: 'white',
          fontWeight: 700,
          fontSize: '0.65rem',
          height: 18,
          minWidth: 18,
          padding: '0 4px',
          boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)',
          animation: count > 0 ? 'pulse 2s ease-in-out infinite' : 'none',
          '@keyframes pulse': {
            '0%, 100%': {
              transform: 'scale(1)',
              boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)',
            },
            '50%': {
              transform: 'scale(1.1)',
              boxShadow: `0 2px 8px ${alpha('#10b981', 0.5)}`,
            },
          },
        },
        ...badgeProps?.sx,
      }}
      {...badgeProps}
    >
      {children}
    </Badge>
  );
}

export default NewDocumentsBadge;
