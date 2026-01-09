'use client';

import { Snackbar, Alert, AlertColor } from '@mui/material';

export interface SnackbarState {
  open: boolean;
  message: string;
  severity: AlertColor;
}

export interface AppSnackbarProps {
  state: SnackbarState;
  onClose: () => void;
  autoHideDuration?: number;
}

export function AppSnackbar({
  state,
  onClose,
  autoHideDuration = 4000,
}: AppSnackbarProps) {
  return (
    <Snackbar
      open={state.open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Alert severity={state.severity} onClose={onClose} variant="filled">
        {state.message}
      </Alert>
    </Snackbar>
  );
}

// Helper to create initial snackbar state
export const initialSnackbarState: SnackbarState = {
  open: false,
  message: '',
  severity: 'success',
};

// Helper functions for snackbar
export const showSuccess = (message: string): SnackbarState => ({
  open: true,
  message,
  severity: 'success',
});

export const showError = (message: string): SnackbarState => ({
  open: true,
  message,
  severity: 'error',
});

export const showInfo = (message: string): SnackbarState => ({
  open: true,
  message,
  severity: 'info',
});

export const showWarning = (message: string): SnackbarState => ({
  open: true,
  message,
  severity: 'warning',
});
