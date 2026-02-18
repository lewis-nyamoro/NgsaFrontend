'use client';

import { ReactNode } from 'react';
import { Box, Typography, Button, alpha } from '@mui/material';
import { Inbox, Search, Error, Add } from '@mui/icons-material';

// ============================================
// TYPES
// ============================================

export interface EmptyStateProps {
  /** Icon to display */
  icon?: ReactNode;
  /** Title text */
  title: string;
  /** Description text */
  description?: string;
  /** Primary action button */
  action?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
  /** Secondary action */
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  /** Compact mode */
  compact?: boolean;
}

// ============================================
// COMPONENT
// ============================================

/**
 * Empty state component for lists, tables, etc.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        py: compact ? 4 : 8,
        px: 3,
      }}
    >
      {icon && (
        <Box
          sx={{
            width: compact ? 56 : 80,
            height: compact ? 56 : 80,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha('#8B3A2F', 0.08),
            color: 'text.secondary',
            mb: 2,
            '& svg': {
              fontSize: compact ? 28 : 40,
            },
          }}
        >
          {icon}
        </Box>
      )}

      <Typography
        variant={compact ? 'subtitle1' : 'h6'}
        fontWeight={600}
        gutterBottom
      >
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 400, mb: action ? 3 : 0 }}
        >
          {description}
        </Typography>
      )}

      {(action || secondaryAction) && (
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          {action && (
            <Button
              variant="contained"
              onClick={action.onClick}
              startIcon={action.icon}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant="outlined"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}

// ============================================
// PRESET EMPTY STATES
// ============================================

export interface PresetEmptyStateProps {
  onAction?: () => void;
  actionLabel?: string;
}

/**
 * Empty state for no data
 */
export function NoDataState({ onAction, actionLabel = 'Ajouter' }: PresetEmptyStateProps) {
  return (
    <EmptyState
      icon={<Inbox />}
      title="Aucune donnée"
      description="Il n'y a pas encore de données à afficher."
      action={onAction ? { label: actionLabel, onClick: onAction, icon: <Add /> } : undefined}
    />
  );
}

/**
 * Empty state for no search results
 */
export function NoSearchResultsState({ onAction }: PresetEmptyStateProps) {
  return (
    <EmptyState
      icon={<Search />}
      title="Aucun résultat"
      description="Aucun élément ne correspond à votre recherche. Essayez avec d'autres termes."
      action={onAction ? { label: 'Réinitialiser', onClick: onAction } : undefined}
    />
  );
}

/**
 * Empty state for error
 */
export function ErrorState({ onAction }: PresetEmptyStateProps) {
  return (
    <EmptyState
      icon={<Error />}
      title="Une erreur est survenue"
      description="Impossible de charger les données. Veuillez réessayer."
      action={onAction ? { label: 'Réessayer', onClick: onAction } : undefined}
    />
  );
}
