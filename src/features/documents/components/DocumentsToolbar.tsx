/**
 * @fileoverview Composant Toolbar pour la page Documents
 * Barre d'outils avec recherche, filtres et options d'affichage
 */

import React from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Badge,
  Typography,
} from '@mui/material';
import {
  Search,
  FilterList,
  ViewList,
  GridView,
  Download,
  Delete,
} from '@mui/icons-material';
import { ViewModeSwitch, ViewType } from '@/features/documents/components';

interface DocumentsToolbarProps {
  // Search
  searchQuery: string;
  onSearchChange: (query: string) => void;

  // Filters
  activeFiltersCount: number;
  onOpenFilters: () => void;

  // View mode
  contentViewType: ViewType;
  onContentViewTypeChange: (type: ViewType) => void;
  viewMode: 'list' | 'grid';
  onViewModeChange: (mode: 'list' | 'grid') => void;

  // Folders/Documents count
  foldersCount: number;
  documentsCount: number;

  // Selection
  selectedCount: number;
  onDownloadSelected?: () => void;
  onDeleteSelected?: () => void;
}

export const DocumentsToolbar: React.FC<DocumentsToolbarProps> = ({
  searchQuery,
  onSearchChange,
  activeFiltersCount,
  onOpenFilters,
  contentViewType,
  onContentViewTypeChange,
  viewMode,
  onViewModeChange,
  foldersCount,
  documentsCount,
  selectedCount,
  onDownloadSelected,
  onDeleteSelected,
}) => {
  return (
    <Box
      sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        {/* Left Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Switch Dossiers/Documents */}
          <ViewModeSwitch
            value={contentViewType}
            onChange={onContentViewTypeChange}
            foldersCount={foldersCount}
            documentsCount={documentsCount}
          />

          {/* Search */}
          <TextField
            size="small"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ width: 250 }}
          />

          {/* Filters */}
          <Badge
            badgeContent={activeFiltersCount}
            color="primary"
            invisible={activeFiltersCount === 0}
          >
            <Button
              variant={activeFiltersCount > 0 ? 'contained' : 'outlined'}
              startIcon={<FilterList />}
              size="small"
              onClick={onOpenFilters}
            >
              Filtrer
            </Button>
          </Badge>
        </Box>

        {/* Right Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Selection Actions */}
          {selectedCount > 0 && (
            <>
              <Typography variant="body2" color="text.secondary">
                {selectedCount} sélectionné(s)
              </Typography>
              {onDownloadSelected && (
                <IconButton size="small" color="primary" onClick={onDownloadSelected}>
                  <Download fontSize="small" />
                </IconButton>
              )}
              {onDeleteSelected && (
                <IconButton size="small" color="error" onClick={onDeleteSelected}>
                  <Delete fontSize="small" />
                </IconButton>
              )}
            </>
          )}

          {/* View Mode Toggle */}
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
        </Box>
      </Box>
    </Box>
  );
};
