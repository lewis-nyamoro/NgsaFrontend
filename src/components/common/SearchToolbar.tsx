/**
 * @fileoverview Search Toolbar Component
 * Reusable toolbar with search, filters and view toggle
 */

'use client';

import {
  Box,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Typography,
} from '@mui/material';
import {
  Search,
  FilterList,
  ViewList,
  GridView,
  Download,
  Delete,
  Add,
} from '@mui/icons-material';
import { ReactNode } from 'react';

// ============================================
// TYPES
// ============================================

export interface SearchToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  
  // Filter
  onFilterClick?: () => void;
  filterLabel?: string;
  
  // View mode
  viewMode?: 'list' | 'grid';
  onViewModeChange?: (mode: 'list' | 'grid') => void;
  showViewToggle?: boolean;
  
  // Selection
  selectedCount?: number;
  onBulkDownload?: () => void;
  onBulkDelete?: () => void;
  
  // Custom actions
  actions?: ReactNode;
  
  // Add button
  onAddClick?: () => void;
  addLabel?: string;
}

// ============================================
// COMPONENT
// ============================================

export function SearchToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Rechercher...',
  onFilterClick,
  filterLabel = 'Filtrer',
  viewMode,
  onViewModeChange,
  showViewToggle = false,
  selectedCount = 0,
  onBulkDownload,
  onBulkDelete,
  actions,
  onAddClick,
  addLabel,
}: SearchToolbarProps) {
  return (
    <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        {/* Left side - Search and Filter */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            size="small"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: 200, sm: 250 } }}
          />
          
          {onFilterClick && (
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              size="small"
              onClick={onFilterClick}
            >
              {filterLabel}
            </Button>
          )}
          
          {onAddClick && (
            <Button
              variant="contained"
              startIcon={<Add />}
              size="small"
              onClick={onAddClick}
            >
              {addLabel || 'Ajouter'}
            </Button>
          )}
        </Box>

        {/* Right side - Actions and View Toggle */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Selection actions */}
          {selectedCount > 0 && (
            <>
              <Typography variant="body2" color="text.secondary">
                {selectedCount} sélectionné(s)
              </Typography>
              {onBulkDownload && (
                <IconButton size="small" color="primary" onClick={onBulkDownload}>
                  <Download fontSize="small" />
                </IconButton>
              )}
              {onBulkDelete && (
                <IconButton size="small" color="error" onClick={onBulkDelete}>
                  <Delete fontSize="small" />
                </IconButton>
              )}
            </>
          )}
          
          {/* Custom actions */}
          {actions}
          
          {/* View toggle */}
          {showViewToggle && onViewModeChange && (
            <>
              <IconButton
                size="small"
                onClick={() => onViewModeChange('list')}
                color={viewMode === 'list' ? 'primary' : 'default'}
              >
                <ViewList fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => onViewModeChange('grid')}
                color={viewMode === 'grid' ? 'primary' : 'default'}
              >
                <GridView fontSize="small" />
              </IconButton>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}
