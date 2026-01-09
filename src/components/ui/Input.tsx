'use client';

import { forwardRef } from 'react';
import {
  TextField,
  TextFieldProps,
  InputAdornment,
  IconButton,
  alpha,
} from '@mui/material';
import { Visibility, VisibilityOff, Search, Clear } from '@mui/icons-material';
import { useState } from 'react';

// ============================================
// TEXT INPUT
// ============================================

export interface InputProps extends Omit<TextFieldProps, 'variant'> {
  /** Show clear button when has value */
  clearable?: boolean;
  /** Callback when clear button clicked */
  onClear?: () => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ clearable, onClear, value, InputProps: inputProps, ...props }, ref) {
    const showClear = clearable && value;

    return (
      <TextField
        ref={ref}
        variant="outlined"
        size="small"
        fullWidth
        value={value}
        InputProps={{
          ...inputProps,
          endAdornment: showClear ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={onClear}
                edge="end"
                aria-label="Effacer"
              >
                <Clear fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : inputProps?.endAdornment,
        }}
        {...props}
      />
    );
  }
);

// ============================================
// PASSWORD INPUT
// ============================================

export interface PasswordInputProps extends Omit<TextFieldProps, 'type' | 'variant'> {}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ InputProps: inputProps, ...props }, ref) {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <TextField
        ref={ref}
        variant="outlined"
        size="small"
        fullWidth
        type={showPassword ? 'text' : 'password'}
        InputProps={{
          ...inputProps,
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        {...props}
      />
    );
  }
);

// ============================================
// SEARCH INPUT
// ============================================

export interface SearchInputProps extends Omit<TextFieldProps, 'variant'> {
  /** Callback when search is cleared */
  onClear?: () => void;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput({ value, onClear, InputProps: inputProps, ...props }, ref) {
    const hasValue = Boolean(value);

    return (
      <TextField
        ref={ref}
        variant="outlined"
        size="small"
        placeholder="Rechercher..."
        value={value}
        InputProps={{
          ...inputProps,
          startAdornment: (
            <InputAdornment position="start">
              <Search color="action" />
            </InputAdornment>
          ),
          endAdornment: hasValue ? (
            <InputAdornment position="end">
              <IconButton size="small" onClick={onClear} edge="end" aria-label="Effacer la recherche">
                <Clear fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            bgcolor: 'background.paper',
          },
        }}
        {...props}
      />
    );
  }
);

// ============================================
// TEXTAREA
// ============================================

export interface TextareaProps extends Omit<TextFieldProps, 'variant' | 'multiline'> {
  /** Number of rows */
  rows?: number;
  /** Min rows for auto-resize */
  minRows?: number;
  /** Max rows for auto-resize */
  maxRows?: number;
}

export const Textarea = forwardRef<HTMLDivElement, TextareaProps>(
  function Textarea({ rows = 4, minRows, maxRows, ...props }, ref) {
    return (
      <TextField
        ref={ref as React.Ref<HTMLDivElement>}
        variant="outlined"
        size="small"
        fullWidth
        multiline
        rows={minRows ? undefined : rows}
        minRows={minRows}
        maxRows={maxRows}
        {...props}
      />
    );
  }
);
