/**
 * @fileoverview Loading Button Component
 * Button with integrated loading state and animations
 */

'use client';

import { Button, ButtonProps, CircularProgress } from '@mui/material';
import { forwardRef } from 'react';

export interface LoadingButtonProps extends Omit<ButtonProps, 'disabled'> {
  loading?: boolean;
  loadingText?: string;
}

export const LoadingButton = forwardRef<HTMLButtonElement, LoadingButtonProps>(
  ({ loading = false, loadingText, children, startIcon, ...props }, ref) => {
    return (
      <Button
        {...props}
        ref={ref}
        disabled={loading || props.disabled}
        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : startIcon}
        sx={{
          transition: 'all 0.2s ease-in-out',
          '&:hover:not(:disabled)': {
            transform: 'translateY(-2px)',
            boxShadow: 4,
          },
          '&:active:not(:disabled)': {
            transform: 'translateY(0)',
          },
          ...props.sx,
        }}
      >
        {loading && loadingText ? loadingText : children}
      </Button>
    );
  }
);

LoadingButton.displayName = 'LoadingButton';
