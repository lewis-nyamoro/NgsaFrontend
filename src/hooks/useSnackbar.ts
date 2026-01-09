'use client';

import { useState, useCallback } from 'react';
import { AlertColor } from '@mui/material';

export interface SnackbarState {
  open: boolean;
  message: string;
  severity: AlertColor;
}

export interface UseSnackbarReturn {
  state: SnackbarState;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
  showWarning: (message: string) => void;
  close: () => void;
}

const initialState: SnackbarState = {
  open: false,
  message: '',
  severity: 'success',
};

export function useSnackbar(): UseSnackbarReturn {
  const [state, setState] = useState<SnackbarState>(initialState);

  const show = useCallback((message: string, severity: AlertColor) => {
    setState({ open: true, message, severity });
  }, []);

  const showSuccess = useCallback((message: string) => show(message, 'success'), [show]);
  const showError = useCallback((message: string) => show(message, 'error'), [show]);
  const showInfo = useCallback((message: string) => show(message, 'info'), [show]);
  const showWarning = useCallback((message: string) => show(message, 'warning'), [show]);

  const close = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  return {
    state,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    close,
  };
}
