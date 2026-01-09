'use client';

import { Button, ButtonProps, CircularProgress } from '@mui/material';

interface ButtonLoaderProps extends ButtonProps {
  loading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
}

export function ButtonLoader({
  loading = false,
  loadingText,
  children,
  disabled,
  startIcon,
  ...props
}: ButtonLoaderProps) {
  return (
    <Button
      {...props}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : startIcon}
    >
      {loading && loadingText ? loadingText : children}
    </Button>
  );
}
