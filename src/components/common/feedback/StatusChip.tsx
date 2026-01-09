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

// Default status configurations
const defaultStatusConfigs: Record<string, StatusConfig> = {
  // Common statuses
  actif: { label: 'Actif', color: '#099F69', bgColor: '#E6F5F0' },
  active: { label: 'Actif', color: '#099F69', bgColor: '#E6F5F0' },
  inactif: { label: 'Inactif', color: '#77878F', bgColor: '#F4F7F9' },
  inactive: { label: 'Inactif', color: '#77878F', bgColor: '#F4F7F9' },
  
  // Task statuses
  todo: { label: 'À faire', color: '#77878F', bgColor: '#F4F7F9' },
  in_progress: { label: 'En cours', color: '#3385F0', bgColor: '#EAF3FD' },
  review: { label: 'En revue', color: '#F68D2A', bgColor: '#FEEFE1' },
  done: { label: 'Terminé', color: '#099F69', bgColor: '#E6F5F0' },
  
  // Employee statuses
  conge: { label: 'En congé', color: '#F68D2A', bgColor: '#FEEFE1' },
  mission: { label: 'En mission', color: '#3385F0', bgColor: '#EAF3FD' },
  
  // Priority
  low: { label: 'Basse', color: '#099F69', bgColor: '#E6F5F0' },
  medium: { label: 'Moyenne', color: '#3385F0', bgColor: '#EAF3FD' },
  high: { label: 'Haute', color: '#F68D2A', bgColor: '#FEEFE1' },
  urgent: { label: 'Urgente', color: '#D02241', bgColor: '#F9E2E6' },
  
  // Document statuses
  traite: { label: 'Traité', color: '#099F69', bgColor: '#E6F5F0' },
  en_attente: { label: 'En attente', color: '#F68D2A', bgColor: '#FEEFE1' },
  archive: { label: 'Archivé', color: '#77878F', bgColor: '#F4F7F9' },
  
  // Finance statuses
  bloque: { label: 'Bloqué', color: '#D02241', bgColor: '#F9E2E6' },
  
  // Generic
  pending: { label: 'En attente', color: '#F68D2A', bgColor: '#FEEFE1' },
  approved: { label: 'Approuvé', color: '#099F69', bgColor: '#E6F5F0' },
  rejected: { label: 'Rejeté', color: '#D02241', bgColor: '#F9E2E6' },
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
    color: '#77878F',
    bgColor: '#F4F7F9',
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
