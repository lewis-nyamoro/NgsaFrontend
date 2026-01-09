'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Avatar,
  alpha,
} from '@mui/material';
import { Warning, Delete, Info, CheckCircle } from '@mui/icons-material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export type ConfirmDialogVariant = 'danger' | 'warning' | 'info' | 'success';

export interface ConfirmDialogProps {
  /** Dialog open state */
  open: boolean;
  /** Close handler */
  onClose: () => void;
  /** Confirm handler */
  onConfirm: () => void;
  /** Dialog title */
  title: string;
  /** Dialog message */
  message: ReactNode;
  /** Confirm button text */
  confirmText?: string;
  /** Cancel button text */
  cancelText?: string;
  /** Dialog variant */
  variant?: ConfirmDialogVariant;
  /** Loading state */
  loading?: boolean;
  /** Custom icon */
  icon?: ReactNode;
}

// ============================================
// VARIANT CONFIG
// ============================================

const variantConfig: Record<ConfirmDialogVariant, { icon: ReactNode; color: string; buttonColor: 'error' | 'warning' | 'info' | 'success' }> = {
  danger: {
    icon: <Delete />,
    color: '#D02241',
    buttonColor: 'error',
  },
  warning: {
    icon: <Warning />,
    color: '#F68D2A',
    buttonColor: 'warning',
  },
  info: {
    icon: <Info />,
    color: '#3385F0',
    buttonColor: 'info',
  },
  success: {
    icon: <CheckCircle />,
    color: '#099F69',
    buttonColor: 'success',
  },
};

// ============================================
// COMPONENT
// ============================================

/**
 * Confirmation dialog component
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  variant = 'danger',
  loading = false,
  icon,
}: ConfirmDialogProps) {
  const config = variantConfig[variant];

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              bgcolor: alpha(config.color, 0.1),
              color: config.color,
            }}
          >
            {icon || config.icon}
          </Avatar>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          disabled={loading}
          color="inherit"
        >
          {cancelText}
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color={config.buttonColor}
          disabled={loading}
        >
          {loading ? 'Chargement...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ============================================
// PRESET DIALOGS
// ============================================

export interface DeleteDialogProps extends Omit<ConfirmDialogProps, 'title' | 'message' | 'variant'> {
  /** Item name to delete */
  itemName?: string;
}

/**
 * Delete confirmation dialog
 */
export function DeleteDialog({
  itemName,
  confirmText = 'Supprimer',
  ...props
}: DeleteDialogProps) {
  return (
    <ConfirmDialog
      title="Confirmer la suppression"
      message={
        itemName
          ? `Êtes-vous sûr de vouloir supprimer "${itemName}" ? Cette action est irréversible.`
          : 'Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.'
      }
      variant="danger"
      confirmText={confirmText}
      {...props}
    />
  );
}

/**
 * Logout confirmation dialog
 */
export function LogoutDialog(props: Omit<ConfirmDialogProps, 'title' | 'message' | 'variant'>) {
  return (
    <ConfirmDialog
      title="Déconnexion"
      message="Êtes-vous sûr de vouloir vous déconnecter ?"
      variant="warning"
      confirmText="Se déconnecter"
      {...props}
    />
  );
}
