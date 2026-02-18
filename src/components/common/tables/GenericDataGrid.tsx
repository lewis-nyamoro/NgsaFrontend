'use client';

/**
 * @fileoverview Composant GenericDataGrid - Table générique avec MUI DataGrid
 * 
 * Fonctionnalités incluses:
 * - Filtres intégrés (texte, sélection, date, nombre)
 * - Tri multi-colonnes
 * - Pagination côté client ou serveur
 * - Sélection de lignes (simple ou multiple)
 * - Actions personnalisables par ligne
 * - Export CSV/Excel (optionnel)
 * - État vide personnalisable
 * - Chargement skeleton
 * - Responsive (masque colonnes sur mobile)
 * - Thème cohérent avec l'application
 * 
 * @example
 * ```tsx
 * <GenericDataGrid
 *   rows={documents}
 *   columns={columns}
 *   loading={isLoading}
 *   checkboxSelection
 *   onRowClick={(row) => handleView(row)}
 *   filterMode="client"
 * />
 * ```
 */

import React, { useMemo, useCallback, useState } from 'react';
import {
  DataGrid,
  GridColDef,
  GridRowSelectionModel,
  GridFilterModel,
  GridSortModel,
  GridPaginationModel,
  GridRowParams,
  GridRenderCellParams,
  GridToolbar,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridSlots,
  GridRowId,
  GridValidRowModel,
} from '@mui/x-data-grid';
import { frFR } from '@mui/x-data-grid/locales';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  Chip,
  Avatar,
  useTheme,
  useMediaQuery,
  alpha,
  LinearProgress,
} from '@mui/material';
import {
  Visibility,
  Edit,
  Delete,
  MoreVert,
  FolderOpen,
  SearchOff,
} from '@mui/icons-material';

// ============================================
// TYPES
// ============================================

/** Configuration d'une action de ligne */
export interface RowAction<T extends GridValidRowModel> {
  /** Identifiant unique de l'action */
  id: string;
  /** Icône MUI à afficher */
  icon: React.ReactNode;
  /** Label pour le tooltip */
  label: string;
  /** Couleur de l'icône (optionnel) */
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | 'inherit';
  /** Fonction appelée au clic */
  onClick: (row: T) => void;
  /** Condition pour afficher l'action (optionnel) */
  show?: (row: T) => boolean;
  /** Condition pour désactiver l'action (optionnel) */
  disabled?: (row: T) => boolean;
}

/** Configuration de filtre personnalisé */
export interface CustomFilter {
  /** Champ à filtrer */
  field: string;
  /** Valeur du filtre */
  value: string | number | boolean | null;
  /** Opérateur de comparaison */
  operator: 'contains' | 'equals' | 'startsWith' | 'endsWith' | 'isEmpty' | 'isNotEmpty' | 'is' | 'not' | '>' | '<' | '>=' | '<=';
}

/** Props du composant GenericDataGrid */
export interface GenericDataGridProps<T extends GridValidRowModel> {
  /** Données à afficher */
  rows: T[];
  /** Définition des colonnes */
  columns: GridColDef<T>[];
  /** Clé unique pour identifier chaque ligne (défaut: 'id') */
  getRowId?: (row: T) => GridRowId;
  /** État de chargement */
  loading?: boolean;
  /** Erreur à afficher */
  error?: Error | null;
  
  // === Sélection ===
  /** Activer la sélection par checkbox */
  checkboxSelection?: boolean;
  /** IDs des lignes sélectionnées */
  rowSelectionModel?: GridRowSelectionModel;
  /** Callback lors de changement de sélection */
  onRowSelectionModelChange?: (selection: GridRowSelectionModel) => void;
  /** Désactiver la sélection de certaines lignes */
  isRowSelectable?: (params: GridRowParams<T>) => boolean;
  
  // === Pagination ===
  /** Mode de pagination: 'client' ou 'server' */
  paginationMode?: 'client' | 'server';
  /** Nombre total de lignes (mode server) */
  rowCount?: number;
  /** Modèle de pagination */
  paginationModel?: GridPaginationModel;
  /** Callback changement de pagination */
  onPaginationModelChange?: (model: GridPaginationModel) => void;
  /** Options de taille de page */
  pageSizeOptions?: number[];
  
  // === Filtres ===
  /** Mode de filtrage: 'client' ou 'server' */
  filterMode?: 'client' | 'server';
  /** Modèle de filtre */
  filterModel?: GridFilterModel;
  /** Callback changement de filtre */
  onFilterModelChange?: (model: GridFilterModel) => void;
  /** Afficher la barre de recherche rapide */
  showQuickFilter?: boolean;
  /** Placeholder de recherche rapide */
  quickFilterPlaceholder?: string;
  
  // === Tri ===
  /** Mode de tri: 'client' ou 'server' */
  sortingMode?: 'client' | 'server';
  /** Modèle de tri */
  sortModel?: GridSortModel;
  /** Callback changement de tri */
  onSortModelChange?: (model: GridSortModel) => void;
  
  // === Actions ===
  /** Actions disponibles par ligne */
  rowActions?: RowAction<T>[];
  /** Callback au clic sur une ligne */
  onRowClick?: (row: T) => void;
  /** Callback au double-clic sur une ligne */
  onRowDoubleClick?: (row: T) => void;
  /** Classe CSS personnalisée pour les lignes */
  getRowClassName?: (params: GridRowParams<T>) => string;
  
  // === Toolbar ===
  /** Afficher la toolbar */
  showToolbar?: boolean;
  /** Afficher le bouton colonnes */
  showColumnsButton?: boolean;
  /** Afficher le bouton filtres */
  showFilterButton?: boolean;
  /** Afficher le bouton densité */
  showDensityButton?: boolean;
  /** Afficher le bouton export */
  showExportButton?: boolean;
  /** Composant toolbar personnalisé */
  customToolbar?: React.ComponentType;
  
  // === États vides ===
  /** Message quand aucune donnée */
  emptyMessage?: string;
  /** Description quand aucune donnée */
  emptyDescription?: string;
  /** Icône état vide */
  emptyIcon?: React.ReactNode;
  /** Action état vide */
  emptyAction?: { label: string; onClick: () => void };
  /** Message quand aucun résultat de recherche */
  noResultsMessage?: string;
  
  // === Style ===
  /** Hauteur du composant */
  height?: number | string;
  /** Hauteur automatique basée sur les lignes */
  autoHeight?: boolean;
  /** Densité: 'compact' | 'standard' | 'comfortable' */
  density?: 'compact' | 'standard' | 'comfortable';
  /** Désactiver le style zébré */
  disableStriped?: boolean;
  /** Style personnalisé */
  sx?: object;
  /** Masquer le footer */
  hideFooter?: boolean;
  /** Masquer la pagination */
  hideFooterPagination?: boolean;
  
  // === Responsive ===
  /** Colonnes à masquer sur mobile (par field) */
  hideOnMobile?: string[];
  /** Colonnes à masquer sur tablette (par field) */
  hideOnTablet?: string[];
}

// ============================================
// TOOLBAR PERSONNALISÉE
// ============================================

interface CustomToolbarProps {
  showColumnsButton?: boolean;
  showFilterButton?: boolean;
  showDensityButton?: boolean;
  showExportButton?: boolean;
  showQuickFilter?: boolean;
  quickFilterPlaceholder?: string;
}

function CustomToolbar({
  showColumnsButton = true,
  showFilterButton = true,
  showDensityButton = true,
  showExportButton = false,
  showQuickFilter = true,
  quickFilterPlaceholder = 'Rechercher...',
}: CustomToolbarProps) {
  return (
    <GridToolbarContainer
      sx={{
        p: 1.5,
        gap: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        flexWrap: 'wrap',
      }}
    >
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
        {showColumnsButton && <GridToolbarColumnsButton />}
        {showFilterButton && <GridToolbarFilterButton />}
        {showDensityButton && <GridToolbarDensitySelector />}
        {showExportButton && <GridToolbarExport />}
      </Box>
      {showQuickFilter && (
        <Box sx={{ ml: 'auto' }}>
          <GridToolbarQuickFilter debounceMs={300} />
        </Box>
      )}
    </GridToolbarContainer>
  );
}

// ============================================
// ÉTATS VIDES
// ============================================

interface EmptyOverlayProps {
  message?: string;
  description?: string;
  icon?: React.ReactNode;
}

function NoRowsOverlay({
  message = 'Aucune donnée',
  description = 'Les données apparaîtront ici',
  icon,
}: EmptyOverlayProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        py: 6,
      }}
    >
      {icon || <FolderOpen sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />}
      <Typography variant="h6" color="text.secondary" gutterBottom>
        {message}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Box>
  );
}

function NoResultsOverlay({ message = 'Aucun résultat trouvé' }: { message?: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        py: 6,
      }}
    >
      <SearchOff sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
      <Typography variant="h6" color="text.secondary" gutterBottom>
        {message}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Essayez de modifier vos filtres
      </Typography>
    </Box>
  );
}

// ============================================
// COMPOSANT PRINCIPAL
// ============================================

export function GenericDataGrid<T extends GridValidRowModel>({
  rows,
  columns: propColumns,
  getRowId = (row) => (row as any).id,
  loading = false,
  error,
  // Sélection
  checkboxSelection = false,
  rowSelectionModel,
  onRowSelectionModelChange,
  isRowSelectable,
  // Pagination
  paginationMode = 'client',
  rowCount,
  paginationModel: propPaginationModel,
  onPaginationModelChange,
  pageSizeOptions = [10, 25, 50, 100],
  // Filtres
  filterMode = 'client',
  filterModel,
  onFilterModelChange,
  showQuickFilter = true,
  quickFilterPlaceholder = 'Rechercher...',
  // Tri
  sortingMode = 'client',
  sortModel,
  onSortModelChange,
  // Actions
  rowActions,
  onRowClick,
  onRowDoubleClick,
  // Toolbar
  showToolbar = true,
  showColumnsButton = true,
  showFilterButton = true,
  showDensityButton = false,
  showExportButton = false,
  customToolbar,
  // États vides
  emptyMessage = 'Aucune donnée',
  emptyDescription = 'Les données apparaîtront ici',
  emptyIcon,
  noResultsMessage = 'Aucun résultat trouvé',
  // Style
  height = 600,
  autoHeight = false,
  density = 'standard',
  disableStriped = false,
  sx,
  hideFooter = false,
  hideFooterPagination = false,
  // Responsive
  hideOnMobile = [],
  hideOnTablet = [],
}: GenericDataGridProps<T>) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  // État interne pagination si non contrôlé
  const [internalPaginationModel, setInternalPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 25,
  });
  
  const paginationModel = propPaginationModel || internalPaginationModel;
  const handlePaginationChange = onPaginationModelChange || setInternalPaginationModel;

  // Colonnes avec masquage responsive et actions
  const columns = useMemo(() => {
    let cols = propColumns.map((col) => {
      // Masquer sur mobile
      if (isMobile && hideOnMobile.includes(col.field)) {
        return { ...col, hide: true };
      }
      // Masquer sur tablette
      if (isTablet && hideOnTablet.includes(col.field)) {
        return { ...col, hide: true };
      }
      return col;
    });

    // Ajouter colonne actions si définie
    if (rowActions && rowActions.length > 0) {
      const actionsColumn: GridColDef<T> = {
        field: 'actions',
        headerName: 'Actions',
        type: 'actions',
        width: Math.max(80, rowActions.length * 40),
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'right',
        headerAlign: 'right',
        renderCell: (params: GridRenderCellParams<T>) => (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {rowActions.map((action) => {
              const show = action.show ? action.show(params.row) : true;
              const disabled = action.disabled ? action.disabled(params.row) : false;
              
              if (!show) return null;
              
              return (
                <Tooltip key={action.id} title={action.label}>
                  <span>
                    <IconButton
                      size="small"
                      color={action.color || 'default'}
                      disabled={disabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        action.onClick(params.row);
                      }}
                    >
                      {action.icon}
                    </IconButton>
                  </span>
                </Tooltip>
              );
            })}
          </Box>
        ),
      };
      cols = [...cols, actionsColumn];
    }

    return cols;
  }, [propColumns, rowActions, isMobile, isTablet, hideOnMobile, hideOnTablet]);

  // Handlers
  const handleRowClick = useCallback(
    (params: GridRowParams<T>) => {
      onRowClick?.(params.row);
    },
    [onRowClick]
  );

  const handleRowDoubleClick = useCallback(
    (params: GridRowParams<T>) => {
      onRowDoubleClick?.(params.row);
    },
    [onRowDoubleClick]
  );

  // Toolbar personnalisée
  const ToolbarComponent = useMemo(() => {
    if (customToolbar) return customToolbar;
    if (!showToolbar) return undefined;
    
    return () => (
      <CustomToolbar
        showColumnsButton={showColumnsButton}
        showFilterButton={showFilterButton}
        showDensityButton={showDensityButton}
        showExportButton={showExportButton}
        showQuickFilter={showQuickFilter}
        quickFilterPlaceholder={quickFilterPlaceholder}
      />
    );
  }, [
    customToolbar,
    showToolbar,
    showColumnsButton,
    showFilterButton,
    showDensityButton,
    showExportButton,
    showQuickFilter,
    quickFilterPlaceholder,
  ]);

  // Slots personnalisés
  const slots: Partial<GridSlots> = useMemo(
    () => ({
      toolbar: ToolbarComponent,
      noRowsOverlay: () => (
        <NoRowsOverlay
          message={emptyMessage}
          description={emptyDescription}
          icon={emptyIcon}
        />
      ),
      noResultsOverlay: () => <NoResultsOverlay message={noResultsMessage} />,
    }),
    [ToolbarComponent, emptyMessage, emptyDescription, emptyIcon, noResultsMessage]
  );

  // Style du DataGrid
  const gridSx = useMemo(
    () => ({
      border: 'none',
      borderRadius: 2,
      '& .MuiDataGrid-columnHeaders': {
        bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.6) : 'grey.50',
        borderBottom: '2px solid',
        borderColor: 'divider',
      },
      '& .MuiDataGrid-columnHeaderTitle': {
        fontWeight: 600,
        fontSize: '0.8rem',
      },
      '& .MuiDataGrid-cell': {
        borderColor: 'divider',
        py: 1,
      },
      '& .MuiDataGrid-row': {
        cursor: onRowClick ? 'pointer' : 'default',
        '&:hover': {
          bgcolor: alpha(theme.palette.primary.main, 0.04),
        },
        '&.Mui-selected': {
          bgcolor: alpha(theme.palette.primary.main, 0.08),
          '&:hover': {
            bgcolor: alpha(theme.palette.primary.main, 0.12),
          },
        },
      },
      // Style zébré
      ...(!disableStriped && {
        '& .MuiDataGrid-row:nth-of-type(even)': {
          bgcolor: 'grey.25',
        },
      }),
      '& .MuiDataGrid-footerContainer': {
        borderTop: '2px solid',
        borderColor: 'divider',
      },
      '& .MuiDataGrid-virtualScroller': {
        minHeight: 200,
      },
      ...sx,
    }),
    [onRowClick, disableStriped, theme, sx]
  );

  // Afficher erreur si présente
  if (error) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error" variant="h6">
          Erreur de chargement
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {error.message}
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={getRowId}
        loading={loading}
        // Sélection
        checkboxSelection={checkboxSelection}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={onRowSelectionModelChange}
        isRowSelectable={isRowSelectable}
        disableRowSelectionOnClick={!!onRowClick}
        // Pagination
        paginationMode={paginationMode}
        rowCount={paginationMode === 'server' ? rowCount : undefined}
        paginationModel={paginationModel}
        onPaginationModelChange={handlePaginationChange}
        pageSizeOptions={pageSizeOptions}
        // Filtres
        filterMode={filterMode}
        filterModel={filterModel}
        onFilterModelChange={onFilterModelChange}
        // Tri
        sortingMode={sortingMode}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        // Événements
        onRowClick={onRowClick ? handleRowClick : undefined}
        onRowDoubleClick={onRowDoubleClick ? handleRowDoubleClick : undefined}
        getRowClassName={getRowClassName}
        // Slots
        slots={slots}
        slotProps={{
          toolbar: {
            showQuickFilter,
            quickFilterProps: { debounceMs: 300 },
          },
        }}
        // Style
        autoHeight={autoHeight}
        density={density}
        hideFooter={hideFooter}
        hideFooterPagination={hideFooterPagination}
        sx={gridSx}
        // Localisation FR
        localeText={frFR.components.MuiDataGrid.defaultProps.localeText}
        // Désactiver virtualisation sur petits datasets
        disableVirtualization={rows.length < 100}
        // Hauteur
        {...(!autoHeight && { style: { height } })}
      />
    </Paper>
  );
}

// ============================================
// HELPERS POUR LES COLONNES
// ============================================

/**
 * Crée une colonne avec rendu de Chip/Badge
 */
export function createChipColumn<T extends GridValidRowModel>(
  field: string,
  headerName: string,
  getChipProps: (value: unknown, row: T) => { label: string; color?: string; bgcolor?: string },
  options?: Partial<GridColDef<T>>
): GridColDef<T> {
  return {
    field,
    headerName,
    width: 120,
    renderCell: (params) => {
      const { label, color, bgcolor } = getChipProps(params.value, params.row);
      return (
        <Chip
          label={label}
          size="small"
          sx={{
            bgcolor: bgcolor || 'grey.100',
            color: color || 'text.primary',
            fontWeight: 500,
            fontSize: '0.7rem',
            height: 22,
          }}
        />
      );
    },
    ...options,
  };
}

/**
 * Crée une colonne avec rendu d'Avatar + Texte
 */
export function createAvatarColumn<T extends GridValidRowModel>(
  field: string,
  headerName: string,
  getAvatarProps: (row: T) => { src?: string; name: string; subtitle?: string },
  options?: Partial<GridColDef<T>>
): GridColDef<T> {
  return {
    field,
    headerName,
    width: 200,
    renderCell: (params) => {
      const { src, name, subtitle } = getAvatarProps(params.row);
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            src={src}
            sx={{
              width: 32,
              height: 32,
              fontSize: '0.8rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
            }}
          >
            {name.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {name}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      );
    },
    ...options,
  };
}

/**
 * Crée une colonne avec rendu de date formatée
 */
export function createDateColumn<T extends GridValidRowModel>(
  field: string,
  headerName: string,
  options?: Partial<GridColDef<T>> & { format?: Intl.DateTimeFormatOptions }
): GridColDef<T> {
  const format = options?.format || { day: '2-digit', month: 'short', year: 'numeric' };
  return {
    field,
    headerName,
    width: 130,
    type: 'date',
    valueGetter: (value) => (value ? new Date(value as string) : null),
    renderCell: (params) => {
      if (!params.value) return '-';
      return (
        <Typography variant="body2" color="text.secondary">
          {(params.value as Date).toLocaleDateString('fr-FR', format)}
        </Typography>
      );
    },
    ...options,
  };
}

/**
 * Crée une colonne avec actions standards (Voir, Modifier, Supprimer)
 */
export function createStandardActionsColumn<T extends GridValidRowModel>(
  onView?: (row: T) => void,
  onEdit?: (row: T) => void,
  onDelete?: (row: T) => void
): GridColDef<T> {
  return {
    field: 'standardActions',
    headerName: 'Actions',
    type: 'actions',
    width: 120,
    sortable: false,
    filterable: false,
    renderCell: (params) => (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        {onView && (
          <Tooltip title="Voir">
            <IconButton size="small" onClick={() => onView(params.row)}>
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {onEdit && (
          <Tooltip title="Modifier">
            <IconButton size="small" onClick={() => onEdit(params.row)}>
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {onDelete && (
          <Tooltip title="Supprimer">
            <IconButton size="small" color="error" onClick={() => onDelete(params.row)}>
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    ),
  };
}

export default GenericDataGrid;
