'use client';

import { TextField, InputAdornment, TextFieldProps } from '@mui/material';
import { Search, Clear } from '@mui/icons-material';
import { IconButton } from '@mui/material';

export interface SearchFieldProps extends Omit<TextFieldProps, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  showClearButton?: boolean;
}

export function SearchField({
  value,
  onChange,
  onClear,
  showClearButton = true,
  placeholder = 'Rechercher...',
  size = 'small',
  ...props
}: SearchFieldProps) {
  const handleClear = () => {
    onChange('');
    onClear?.();
  };

  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      size={size}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" />
          </InputAdornment>
        ),
        endAdornment: showClearButton && value ? (
          <InputAdornment position="end">
            <IconButton size="small" onClick={handleClear}>
              <Clear fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
      {...props}
    />
  );
}
