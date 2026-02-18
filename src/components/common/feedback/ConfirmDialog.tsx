/**
 * @fileoverview Confirm Dialog Component
 * Animated confirmation dialog with better UX
 */

'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Slide,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Warning, Delete, CheckCircle } from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import { forwardRef } from 'react';

const SlideTransition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string | React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  severity?: 'warning' | 'error' | 'info' | 'success';
  showWarning?: boolean;
  warningMessage?: string;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  isLoading = false,
  severity = 'warning',
  showWarning = true,
  warningMessage = 'Cette action est irréversible.',
}: ConfirmDialogProps) {
  const getIcon = () => {
    switch (severity) {
      case 'error':
        return <Delete sx={{ fontSize: 48, color: 'error.main' }} />;
      case 'success':
        return <CheckCircle sx={{ fontSize: 48, color: 'success.main' }} />;
      case 'info':
        return <Warning sx={{ fontSize: 48, color: 'info.main' }} />;
      default:
        return <Warning sx={{ fontSize: 48, color: 'warning.main' }} />;
    }
  };

  const getColor = () => {
    switch (severity) {
      case 'error':
        return 'error';
      case 'success':
        return 'success';
      case 'info':
        return 'info';
      default:
        return 'warning';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isLoading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      TransitionComponent={SlideTransition}
      transitionDuration={300}
    >
      <DialogTitle sx={{ textAlign: 'center', pt: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          {getIcon()}
        </Box>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ mb: showWarning ? 2 : 0, textAlign: 'center' }}>
          {message}
        </Typography>
        {showWarning && (
          <Alert severity={getColor()} sx={{ mt: 2 }}>
            {warningMessage}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1, justifyContent: 'center' }}>
        <Button
          onClick={onClose}
          disabled={isLoading}
          variant="outlined"
          sx={{
            minWidth: 120,
            transition: 'all 0.2s',
            '&:hover:not(:disabled)': {
              transform: 'translateY(-2px)',
            },
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color={getColor()}
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{
            minWidth: 120,
            transition: 'all 0.2s',
            '&:hover:not(:disabled)': {
              transform: 'translateY(-2px)',
              boxShadow: 4,
            },
          }}
        >
          {isLoading ? 'Traitement...' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
