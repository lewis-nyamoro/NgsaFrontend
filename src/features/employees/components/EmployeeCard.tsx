'use client';

import { Box, Avatar, Typography, IconButton, Tooltip, alpha } from '@mui/material';
import { Edit, Delete, Visibility, MoreVert } from '@mui/icons-material';
import { Card, StatusBadge, StatusVariant } from '@/components/ui';
import { Employee, getFullName, getInitials, getStatusConfig } from '../types';

// ============================================
// TYPES
// ============================================

export interface EmployeeCardProps {
  employee: Employee;
  onView?: (employee: Employee) => void;
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
}

// ============================================
// STATUS MAPPING
// ============================================

const statusToVariant: Record<string, StatusVariant> = {
  actif: 'success',
  conge: 'warning',
  mission: 'info',
  inactif: 'neutral',
  suspendu: 'error',
};

// ============================================
// COMPONENT
// ============================================

export function EmployeeCard({ employee, onView, onEdit, onDelete }: EmployeeCardProps) {
  const statusConfig = getStatusConfig(employee.status);

  return (
    <Card hoverable onClick={() => onView?.(employee)}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        {/* Avatar */}
        <Avatar
          src={employee.avatar}
          sx={{
            width: 48,
            height: 48,
            bgcolor: alpha('#3385F0', 0.1),
            color: '#3385F0',
            fontWeight: 600,
          }}
        >
          {getInitials(employee)}
        </Avatar>

        {/* Info */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" fontWeight={600} noWrap>
            {getFullName(employee)}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {employee.position}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {employee.department}
          </Typography>
        </Box>

        {/* Status */}
        <StatusBadge
          status={statusToVariant[employee.status] || 'neutral'}
          label={statusConfig.label}
        />
      </Box>

      {/* Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 0.5 }}>
        <Tooltip title="Voir">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onView?.(employee);
            }}
          >
            <Visibility fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Modifier">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(employee);
            }}
          >
            <Edit fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Supprimer">
          <IconButton
            size="small"
            color="error"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(employee);
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Card>
  );
}
