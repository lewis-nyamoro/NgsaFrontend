'use client';

import { Chip, ChipProps } from '@mui/material';

export interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
}

export type StatusVariant = string;

export interface StatusChipProps {
  status: string;
  statusConfig?: Record<string, StatusConfig>;
  size?: 'small' | 'medium';
  sx?: ChipProps['sx'];
}

// Default status configurations — palette: primary #8B3A2F, accent #B45309, neutral #6C7A86
const defaultStatusConfigs: Record<string, StatusConfig> = {
  // Common statuses
  actif: { label: 'Actif', color: '#10B981', bgColor: '#ECFDF5' },
  active: { label: 'Actif', color: '#10B981', bgColor: '#ECFDF5' },
  inactif: { label: 'Inactif', color: '#6C7A86', bgColor: '#F8F9FA' },
  inactive: { label: 'Inactif', color: '#6C7A86', bgColor: '#F8F9FA' },
  
  // Task statuses
  todo: { label: 'À faire', color: '#6C7A86', bgColor: '#F8F9FA' },
  in_progress: { label: 'En cours', color: '#8B3A2F', bgColor: '#FBF0EE' },
  review: { label: 'En revue', color: '#B45309', bgColor: '#FFF8EB' },
  done: { label: 'Terminé', color: '#10B981', bgColor: '#ECFDF5' },
  
  // Employee statuses
  conge: { label: 'En congé', color: '#B45309', bgColor: '#FFF8EB' },
  mission: { label: 'En mission', color: '#8B3A2F', bgColor: '#FBF0EE' },
  
  // Priority
  low: { label: 'Basse', color: '#10B981', bgColor: '#ECFDF5' },
  medium: { label: 'Moyenne', color: '#8B3A2F', bgColor: '#FBF0EE' },
  high: { label: 'Haute', color: '#B45309', bgColor: '#FFF8EB' },
  urgent: { label: 'Urgente', color: '#EF4444', bgColor: '#FEF2F2' },
  
  // Document statuses
  traite: { label: 'Traité', color: '#10B981', bgColor: '#ECFDF5' },
  en_attente: { label: 'En attente', color: '#B45309', bgColor: '#FFF8EB' },
  archive: { label: 'Archivé', color: '#6C7A86', bgColor: '#F8F9FA' },
  
  // Finance statuses
  bloque: { label: 'Bloqué', color: '#EF4444', bgColor: '#FEF2F2' },
  
  // Generic
  pending: { label: 'En attente', color: '#B45309', bgColor: '#FFF8EB' },
  approved: { label: 'Approuvé', color: '#10B981', bgColor: '#ECFDF5' },
  rejected: { label: 'Rejeté', color: '#EF4444', bgColor: '#FEF2F2' },
};

export function StatusChip({
  status,
  statusConfig,
  size = 'small',
  sx,
}: StatusChipProps) {
  const configs = { ...defaultStatusConfigs, ...statusConfig };
  const config = configs[status.toLowerCase()] || {
    label: status,
    color: '#6C7A86',
    bgColor: '#F8F9FA',
  };

  return (
    <Chip
      label={config.label}
      size={size}
      sx={{
        bgcolor: config.bgColor,
        color: config.color,
        fontWeight: 500,
        fontSize: '0.7rem',
        height: size === 'small' ? 22 : 28,
        ...sx,
      }}
    />
  );
}
