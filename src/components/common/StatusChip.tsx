/**
 * @fileoverview Status Chip Component
 * Reusable status indicator chip
 */

'use client';

import { Chip, ChipProps } from '@mui/material';

// ============================================
// TYPES
// ============================================

export type StatusType = 
  | 'success' | 'warning' | 'error' | 'info' | 'default'
  | 'active' | 'inactive' | 'pending' | 'completed' | 'cancelled'
  | 'draft' | 'published' | 'archived';

export interface StatusChipProps {
  status: StatusType | string;
  label?: string;
  size?: ChipProps['size'];
  variant?: ChipProps['variant'];
}

// ============================================
// HELPERS
// ============================================

const statusConfig: Record<string, { color: ChipProps['color']; label: string }> = {
  // Generic
  success: { color: 'success', label: 'Succès' },
  warning: { color: 'warning', label: 'Attention' },
  error: { color: 'error', label: 'Erreur' },
  info: { color: 'info', label: 'Info' },
  default: { color: 'default', label: 'Par défaut' },
  
  // State
  active: { color: 'success', label: 'Actif' },
  inactive: { color: 'default', label: 'Inactif' },
  pending: { color: 'warning', label: 'En attente' },
  completed: { color: 'success', label: 'Terminé' },
  cancelled: { color: 'error', label: 'Annulé' },
  
  // Document
  draft: { color: 'default', label: 'Brouillon' },
  published: { color: 'success', label: 'Publié' },
  archived: { color: 'info', label: 'Archivé' },
  
  // Task
  todo: { color: 'default', label: 'À faire' },
  in_progress: { color: 'info', label: 'En cours' },
  done: { color: 'success', label: 'Fait' },
  blocked: { color: 'error', label: 'Bloqué' },
  
  // HR
  present: { color: 'success', label: 'Présent' },
  absent: { color: 'error', label: 'Absent' },
  leave: { color: 'warning', label: 'Congé' },
  
  // Finance
  paid: { color: 'success', label: 'Payé' },
  unpaid: { color: 'error', label: 'Impayé' },
  partial: { color: 'warning', label: 'Partiel' },
};

// ============================================
// COMPONENT
// ============================================

export function StatusChip({
  status,
  label,
  size = 'small',
  variant = 'filled',
}: StatusChipProps) {
  const config = statusConfig[status.toLowerCase()] || { color: 'default', label: status };
  
  return (
    <Chip
      label={label || config.label}
      color={config.color}
      size={size}
      variant={variant}
      sx={{ fontWeight: 500 }}
    />
  );
}
