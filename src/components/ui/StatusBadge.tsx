'use client';

import { Chip, ChipProps, alpha } from '@mui/material';
import { STATUS_COLORS } from '@/core/constants';

// ============================================
// TYPES
// ============================================

export type StatusVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'purple' | 'cyan';

export interface StatusBadgeProps extends Omit<ChipProps, 'color'> {
  /** Status variant */
  status: StatusVariant;
  /** Filled or outlined style */
  filled?: boolean;
}

// ============================================
// COLOR MAPPING
// ============================================

const getStatusColor = (status: StatusVariant): string => {
  const colorMap: Record<StatusVariant, string> = {
    success: STATUS_COLORS.success,
    warning: STATUS_COLORS.warning,
    error: STATUS_COLORS.error,
    info: STATUS_COLORS.info,
    neutral: STATUS_COLORS.neutral,
    purple: STATUS_COLORS.purple,
    cyan: STATUS_COLORS.cyan,
  };
  return colorMap[status];
};

// ============================================
// COMPONENT
// ============================================

/**
 * Status badge component with predefined color variants
 */
export function StatusBadge({
  status,
  filled = false,
  label,
  size = 'small',
  sx,
  ...props
}: StatusBadgeProps) {
  const color = getStatusColor(status);

  return (
    <Chip
      label={label}
      size={size}
      sx={{
        bgcolor: filled ? color : alpha(color, 0.1),
        color: filled ? 'white' : color,
        fontWeight: 600,
        border: filled ? 'none' : `1px solid ${alpha(color, 0.3)}`,
        ...sx,
      }}
      {...props}
    />
  );
}

// ============================================
// PRESET BADGES
// ============================================

export interface PresetBadgeProps extends Omit<StatusBadgeProps, 'status' | 'label'> {
  label?: string;
}

export function ActiveBadge({ label = 'Actif', ...props }: PresetBadgeProps) {
  return <StatusBadge status="success" label={label} {...props} />;
}

export function InactiveBadge({ label = 'Inactif', ...props }: PresetBadgeProps) {
  return <StatusBadge status="neutral" label={label} {...props} />;
}

export function PendingBadge({ label = 'En attente', ...props }: PresetBadgeProps) {
  return <StatusBadge status="warning" label={label} {...props} />;
}

export function ErrorBadge({ label = 'Erreur', ...props }: PresetBadgeProps) {
  return <StatusBadge status="error" label={label} {...props} />;
}

export function InfoBadge({ label = 'Info', ...props }: PresetBadgeProps) {
  return <StatusBadge status="info" label={label} {...props} />;
}

// ============================================
// PRIORITY BADGE
// ============================================

export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

export interface PriorityBadgeProps extends Omit<ChipProps, 'color'> {
  priority: PriorityLevel;
}

const priorityConfig: Record<PriorityLevel, { label: string; status: StatusVariant }> = {
  low: { label: 'Basse', status: 'neutral' },
  medium: { label: 'Moyenne', status: 'info' },
  high: { label: 'Haute', status: 'warning' },
  urgent: { label: 'Urgente', status: 'error' },
};

export function PriorityBadge({ priority, ...props }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  return <StatusBadge status={config.status} label={config.label} {...props} />;
}

// ============================================
// TASK STATUS BADGE
// ============================================

export type TaskStatusType = 'todo' | 'in_progress' | 'review' | 'done' | 'cancelled';

export interface TaskStatusBadgeProps extends Omit<ChipProps, 'color'> {
  taskStatus: TaskStatusType;
}

const taskStatusConfig: Record<TaskStatusType, { label: string; status: StatusVariant }> = {
  todo: { label: 'À faire', status: 'neutral' },
  in_progress: { label: 'En cours', status: 'info' },
  review: { label: 'En revue', status: 'purple' },
  done: { label: 'Terminé', status: 'success' },
  cancelled: { label: 'Annulé', status: 'error' },
};

export function TaskStatusBadge({ taskStatus, ...props }: TaskStatusBadgeProps) {
  const config = taskStatusConfig[taskStatus];
  return <StatusBadge status={config.status} label={config.label} {...props} />;
}
