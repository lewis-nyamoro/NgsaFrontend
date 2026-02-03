/**
 * @fileoverview Filtres avancés pour les documents
 * 
 * Filtres:
 * - Période (date range)
 * - Catégorie (multi-select)
 * - Plan/Roadmap (multi-select)
 * - Type de fichier
 * - Auteur
 */

'use client';

import React, { useState } from 'react';
import {
  Box,
  Paper,
  Stack,
  TextField,
  Autocomplete,
  Button,
  Chip,
  Typography,
  Collapse,
  IconButton,
} from '@mui/material';
import {
  FilterList,
  Clear,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

// ============================================
// TYPES
// ============================================

export interface DocumentFiltersState {
  /** Recherche par nom */
  search?: string;
  /** Date de début */
  startDate?: Dayjs | null;
  /** Date de fin */
  endDate?: Dayjs | null;
  /** Catégories sélectionnées */
  categories?: string[];
  /** Plans/Roadmaps sélectionnés */
  plans?: string[];
  /** Types de fichiers */
  fileTypes?: string[];
  /** Auteurs */
  authors?: string[];
}

export interface DocumentFiltersProps {
  /** État actuel des filtres */
  filters: DocumentFiltersState;
  /** Callback lors du changement de filtres */
  onChange: (filters: DocumentFiltersState) => void;
  /** Options disponibles */
  availableCategories?: string[];
  availablePlans?: Array<{ id: string; name: string }>;
  availableFileTypes?: string[];
  availableAuthors?: Array<{ id: string; name: string }>;
  /** Afficher les filtres par défaut */
  defaultExpanded?: boolean;
}

// ============================================
// COMPOSANT
// ============================================

export function DocumentFilters({
  filters,
  onChange,
  availableCategories = [],
  availablePlans = [],
  availableFileTypes = [],
  availableAuthors = [],
  defaultExpanded = false,
}: DocumentFiltersProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const handleChange = (key: keyof DocumentFiltersState, value: any) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const handleClear = () => {
    onChange({
      search: '',
      startDate: null,
      endDate: null,
      categories: [],
      plans: [],
      fileTypes: [],
      authors: [],
    });
  };

  const hasActiveFilters = 
    filters.search ||
    filters.startDate ||
    filters.endDate ||
    (filters.categories && filters.categories.length > 0) ||
    (filters.plans && filters.plans.length > 0) ||
    (filters.fileTypes && filters.fileTypes.length > 0) ||
    (filters.authors && filters.authors.length > 0);

  return (
    <Paper sx={{ mb: 2, overflow: 'hidden' }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: 'grey.50',
          cursor: 'pointer',
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <FilterList />
          <Typography variant="subtitle1" fontWeight={600}>
            Filtres
          </Typography>
          {hasActiveFilters && (
            <Chip
              label={`${Object.values(filters).filter(v => v && (Array.isArray(v) ? v.length > 0 : true)).length} actif(s)`}
              size="small"
              color="primary"
            />
          )}
        </Stack>
        
        <Stack direction="row" spacing={1}>
          {hasActiveFilters && (
            <Button
              size="small"
              startIcon={<Clear />}
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            >
              Réinitialiser
            </Button>
          )}
          <IconButton size="small">
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Stack>
      </Box>

      {/* Contenu des filtres */}
      <Collapse in={expanded}>
        <Box sx={{ p: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Stack spacing={2}>
              {/* Recherche */}
              <TextField
                fullWidth
                label="Rechercher un document"
                placeholder="Nom, description..."
                value={filters.search || ''}
                onChange={(e) => handleChange('search', e.target.value)}
                size="small"
              />

              {/* Période */}
              <Stack direction="row" spacing={2}>
                <DatePicker
                  label="Date de début"
                  value={filters.startDate || null}
                  onChange={(date) => handleChange('startDate', date)}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true,
                    },
                  }}
                />
                <DatePicker
                  label="Date de fin"
                  value={filters.endDate || null}
                  onChange={(date) => handleChange('endDate', date)}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true,
                    },
                  }}
                />
              </Stack>

              {/* Catégories */}
              <Autocomplete
                multiple
                options={availableCategories}
                value={filters.categories || []}
                onChange={(_, value) => handleChange('categories', value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Catégories"
                    placeholder="Sélectionner..."
                    size="small"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                      key={option}
                    />
                  ))
                }
              />

              {/* Plans/Roadmaps */}
              <Autocomplete
                multiple
                options={availablePlans}
                getOptionLabel={(option) => option.name}
                value={availablePlans.filter(p => filters.plans?.includes(p.id)) || []}
                onChange={(_, value) => handleChange('plans', value.map(v => v.id))}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Plans / Roadmaps"
                    placeholder="Sélectionner..."
                    size="small"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      label={option.name}
                      size="small"
                      {...getTagProps({ index })}
                      key={option.id}
                    />
                  ))
                }
              />

              {/* Types de fichiers */}
              <Autocomplete
                multiple
                options={availableFileTypes}
                value={filters.fileTypes || []}
                onChange={(_, value) => handleChange('fileTypes', value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Types de fichiers"
                    placeholder="PDF, DOCX, XLSX..."
                    size="small"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      label={option.toUpperCase()}
                      size="small"
                      {...getTagProps({ index })}
                      key={option}
                    />
                  ))
                }
              />

              {/* Auteurs */}
              <Autocomplete
                multiple
                options={availableAuthors}
                getOptionLabel={(option) => option.name}
                value={availableAuthors.filter(a => filters.authors?.includes(a.id)) || []}
                onChange={(_, value) => handleChange('authors', value.map(v => v.id))}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Auteurs"
                    placeholder="Sélectionner..."
                    size="small"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      label={option.name}
                      size="small"
                      {...getTagProps({ index })}
                      key={option.id}
                    />
                  ))
                }
              />
            </Stack>
          </LocalizationProvider>
        </Box>
      </Collapse>
    </Paper>
  );
}

export default DocumentFilters;
