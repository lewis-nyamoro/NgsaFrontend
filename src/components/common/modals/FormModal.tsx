/**
 * @fileoverview FormModal Component
 * A reusable modal for forms with submit/cancel actions
 */

'use client';

import { ReactNode } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { Close } from '@mui/icons-material';

// ============================================
// TYPES
// ============================================

export interface FormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  submitText?: string;
  cancelText?: string;
  submitIcon?: ReactNode;
  submitColor?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
  isLoading?: boolean;
  isSubmitDisabled?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  showCancelButton?: boolean;
  onCancel?: () => void;
  headerIcon?: ReactNode;
}

// ============================================
// COMPONENT
// ============================================

export function FormModal({
  open,
  onClose,
  onSubmit,
  title,
  subtitle,
  children,
  submitText = 'Enregistrer',
  cancelText = 'Annuler',
  submitIcon,
  submitColor = 'primary',
  isLoading = false,
  isSubmitDisabled = false,
  maxWidth = 'sm',
  fullWidth = true,
  showCancelButton = true,
  onCancel,
  headerIcon,
}: FormModalProps) {
  const handleCancel = onCancel || onClose;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      PaperProps={{
        component: 'form',
        onSubmit: handleSubmit,
        sx: { borderRadius: 2 },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: subtitle ? 0 : 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {headerIcon && (
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: `${submitColor}.lighter`,
                color: `${submitColor}.main`,
              }}
            >
              {headerIcon}
            </Box>
          )}
          <Box>
            <Typography variant="h6" component="span" fontWeight={600}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ color: 'grey.500' }}
          disabled={isLoading}
        >
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {children}
        </Box>
      </DialogContent>

      {/* Actions */}
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        {showCancelButton && (
          <Button
            onClick={handleCancel}
            disabled={isLoading}
            color="inherit"
            sx={{ color: 'text.secondary' }}
          >
            {cancelText}
          </Button>
        )}
        <Button
          type="submit"
          variant="contained"
          color={submitColor}
          disabled={isLoading || isSubmitDisabled}
          startIcon={
            isLoading ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              submitIcon
            )
          }
        >
          {isLoading ? 'Chargement...' : submitText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
