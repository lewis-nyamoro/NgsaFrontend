'use client';

import { ReactNode } from 'react';
import { Box, Typography, Button, SxProps, Theme } from '@mui/material';
import { Add, FilterList } from '@mui/icons-material';
import { SearchField } from '../forms/SearchField';

export interface TableHeaderAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
}

export interface TableHeaderProps {
  title?: string;
  subtitle?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  showFilter?: boolean;
  onFilterClick?: () => void;
  actions?: TableHeaderAction[];
  children?: ReactNode;
  sx?: SxProps<Theme>;
}

export function TableHeader({
  title,
  subtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Rechercher...',
  showFilter = false,
  onFilterClick,
  actions = [],
  children,
  sx,
}: TableHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        mb: 2,
        ...sx,
      }}
    >
      {(title || subtitle) && (
        <Box>
          {title && (
            <Typography variant="h6" fontWeight={600}>
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        {onSearchChange && (
          <SearchField
            value={searchValue || ''}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
            sx={{ width: { xs: '100%', sm: 250 } }}
          />
        )}

        {showFilter && onFilterClick && (
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            size="small"
            onClick={onFilterClick}
          >
            Filtrer
          </Button>
        )}

        {actions.map((action, index) => (
          <Button
            key={index}
            variant={action.variant || 'contained'}
            color={action.color}
            startIcon={action.icon}
            size="small"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        ))}

        {children}
      </Box>
    </Box>
  );
}
