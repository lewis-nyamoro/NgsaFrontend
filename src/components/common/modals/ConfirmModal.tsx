'use client';

import { ReactNode } from 'react';
import { Button, Typography, Box, Avatar } from '@mui/material';
import { Warning, Delete, CheckCircle, Info } from '@mui/icons-material';
import { BaseModal } from './BaseModal';

export type ConfirmVariant = 'danger' | 'warning' | 'success' | 'info';

export interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string | ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  loading?: boolean;
}

const variantConfig: Record<ConfirmVariant, { icon: ReactNode; color: string; bgColor: string }> = {
  danger: {
    icon: <Delete />,
    color: '#EF4444',
    bgColor: '#FEF2F2',
  },
  warning: {
    icon: <Warning />,
    color: '#B45309',
    bgColor: '#FFF8EB',
  },
  success: {
    icon: <CheckCircle />,
    color: '#10B981',
    bgColor: '#ECFDF5',
  },
  info: {
    icon: <Info />,
    color: '#8B3A2F',
    bgColor: '#FBF0EE',
  },
};

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  variant = 'danger',
  loading = false,
}: ConfirmModalProps) {
  const config = variantConfig[variant];

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="xs"
      showCloseButton={false}
      actions={
        <>
          <Button onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant="contained"
            color={variant === 'danger' ? 'error' : variant === 'warning' ? 'warning' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
            startIcon={config.icon}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 2 }}>
        <Avatar
          sx={{
            width: 56,
            height: 56,
            bgcolor: config.bgColor,
            mb: 2,
          }}
        >
          <Box sx={{ color: config.color, display: 'flex' }}>{config.icon}</Box>
        </Avatar>
        {typeof message === 'string' ? (
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        ) : (
          message
        )}
      </Box>
    </BaseModal>
  );
}
