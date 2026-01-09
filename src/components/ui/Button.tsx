'use client';

import { forwardRef } from 'react';
import {
  Button as MuiButton,
  ButtonProps as MuiButtonProps,
  CircularProgress,
  alpha,
} from '@mui/material';

// ============================================
// TYPES
// ============================================

export interface ButtonProps extends Omit<MuiButtonProps, 'color'> {
  /** Loading state */
  loading?: boolean;
  /** Custom color variant */
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  /** Icon only button (square) */
  iconOnly?: boolean;
}

// ============================================
// COMPONENT
// ============================================

/**
 * Enhanced Button component with loading state
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      loading = false,
      disabled,
      startIcon,
      endIcon,
      variant = 'contained',
      color = 'primary',
      size = 'medium',
      iconOnly = false,
      sx,
      ...props
    },
    ref
  ) {
    const isDisabled = disabled || loading;

    return (
      <MuiButton
        ref={ref}
        variant={variant}
        color={color}
        size={size}
        disabled={isDisabled}
        startIcon={loading ? undefined : startIcon}
        endIcon={loading ? undefined : endIcon}
        sx={{
          position: 'relative',
          minWidth: iconOnly ? 'auto' : undefined,
          px: iconOnly ? 1 : undefined,
          ...sx,
        }}
        {...props}
      >
        {loading && (
          <CircularProgress
            size={size === 'small' ? 16 : size === 'large' ? 24 : 20}
            color="inherit"
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        )}
        <span style={{ visibility: loading ? 'hidden' : 'visible' }}>
          {children}
        </span>
      </MuiButton>
    );
  }
);

// ============================================
// VARIANTS
// ============================================

/**
 * Primary action button
 */
export const PrimaryButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function PrimaryButton(props, ref) {
    return <Button ref={ref} variant="contained" color="primary" {...props} />;
  }
);

/**
 * Secondary action button
 */
export const SecondaryButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function SecondaryButton(props, ref) {
    return <Button ref={ref} variant="outlined" color="primary" {...props} />;
  }
);

/**
 * Danger/Delete button
 */
export const DangerButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function DangerButton(props, ref) {
    return <Button ref={ref} variant="contained" color="error" {...props} />;
  }
);

/**
 * Success button
 */
export const SuccessButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function SuccessButton(props, ref) {
    return <Button ref={ref} variant="contained" color="success" {...props} />;
  }
);

/**
 * Text/Link button
 */
export const TextButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function TextButton(props, ref) {
    return <Button ref={ref} variant="text" {...props} />;
  }
);
