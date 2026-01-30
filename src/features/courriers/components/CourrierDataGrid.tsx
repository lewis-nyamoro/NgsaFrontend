/**
 * @fileoverview Courrier DataGrid Component
 * Tableau des courriers utilisant GenericDataGrid avec filtres MUI intégrés
 */

'use client';

import React, { useMemo, useCallback } from 'react';
import { GridColDef, GridRowSelectionModel, GridPaginationModel, GridRenderCellParams } from '@mui/x-data-grid';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Star,
  StarBorder,
  Reply,
  Forward,
  MoreVert,
} from '@mui/icons-material';
import { GenericDataGrid, RowAction } from '@/components/common/tables/GenericDataGrid';
import {
  Courrier,
  statusConfig,
  priorityConfig,
  CourriersPaginationMeta,
} from '@/features/courriers/types';

// ============================================
// TYPES
// ============================================

export interface CourrierDataGridProps {
  /** Liste des courriers */
  courriers: Courrier[];
  /** État de chargement */
  isLoading?: boolean;
  /** Métadonnées de pagination */
  meta?: CourriersPaginationMeta;
  /** IDs sélectionnés */
  selectedIds?: string[];
  // Callbacks
  onView: (courrier: Courrier) => void;
  onReply: (courrier: Courrier) => void;
  onForward: (courrier: Courrier) => void;
  onToggleStar: (courrier: Courrier) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, courrier: Courrier) => void;
  onSelectionChange?: (ids: string[]) => void;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
}

// ============================================
// HELPERS
// ============================================

/** Crée un chip de statut */
function StatusChip({ status }: { status: Courrier['status'] }) {
  const config = statusConfig[status];
  return (
    <Chip
      label={config?.label || status}
      size="small"
      sx={{
        bgcolor: config?.bg || '#F4F7F9',
        color: config?.color || '#77878F',
        fontWeight: 500,
        fontSize: '0.7rem',
        height: 22,
      }}
    />
  );
}

/** Crée un chip de priorité */
function PriorityChip({ priority }: { priority: Courrier['pertinance'] }) {
  const config = priorityConfig[priority];
  if (!config) {
    return (
      <Chip
        label={priority}
        size="small"
        sx={{
          bgcolor: '#F4F7F9',
          color: '#77878F',
          fontWeight: 500,
          fontSize: '0.7rem',
          height: 22,
        }}
      />
    );
  }
  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        bgcolor: config.bg,
        color: config.color,
        fontWeight: 500,
        fontSize: '0.7rem',
        height: 22,
      }}
    />
  );
}

// ============================================
// COMPOSANT
// ============================================

export function CourrierDataGrid({
  courriers,
  isLoading = false,
  meta,
  selectedIds = [],
  onView,
  onReply,
  onForward,
  onToggleStar,
  onMenuOpen,
  onSelectionChange,
  onPageChange,
  onRowsPerPageChange,
}: CourrierDataGridProps) {
  
  // Gestion de la sélection
  const handleSelectionChange = useCallback(
    (selection: GridRowSelectionModel) => {
      const ids = Array.from(selection.ids) as string[];
      onSelectionChange?.(ids);
    },
    [onSelectionChange]
  );

  // Gestion de la pagination
  const handlePaginationChange = useCallback(
    (model: GridPaginationModel) => {
      if (model.page !== meta?.page) {
        onPageChange?.(model.page);
      }
      if (model.pageSize !== meta?.size) {
        onRowsPerPageChange?.(model.pageSize);
      }
    },
    [meta, onPageChange, onRowsPerPageChange]
  );

  // Actions par ligne
  const rowActions: RowAction<Courrier>[] = useMemo(
    () => [
      {
        id: 'star',
        icon: <Star fontSize="small" />,
        label: 'Favori',
        color: 'warning',
        onClick: onToggleStar,
        show: (row) => row.starred === true,
      },
      {
        id: 'unstar',
        icon: <StarBorder fontSize="small" />,
        label: 'Ajouter aux favoris',
        onClick: onToggleStar,
        show: (row) => !row.starred,
      },
      {
        id: 'reply',
        icon: <Reply fontSize="small" />,
        label: 'Répondre',
        onClick: onReply,
      },
      {
        id: 'forward',
        icon: <Forward fontSize="small" />,
        label: 'Transférer',
        onClick: onForward,
      },
      {
        id: 'menu',
        icon: <MoreVert fontSize="small" />,
        label: 'Plus d\'options',
        onClick: (row) => {
          // Créer un événement synthétique pour le menu
          const event = new MouseEvent('click') as unknown as React.MouseEvent<HTMLElement>;
          onMenuOpen(event, row);
        },
      },
    ],
    [onToggleStar, onReply, onForward, onMenuOpen]
  );

  // Définition des colonnes
  const columns: GridColDef<Courrier>[] = useMemo(
    () => [
      {
        field: 'starred',
        headerName: '',
        width: 50,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {!params.row.isRead && (
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: '#099F69',
                  flexShrink: 0,
                }}
              />
            )}
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar(params.row);
              }}
              sx={{
                color: params.row.starred ? 'warning.main' : 'grey.400',
              }}
            >
              {params.row.starred ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
            </IconButton>
          </Box>
        ),
      },
      {
        field: 'objet',
        headerName: 'Objet',
        flex: 2,
        minWidth: 200,
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <Box>
            <Typography
              variant="body2"
              fontWeight={!params.row.isRead ? 700 : 500}
              color={!params.row.isRead ? 'primary.main' : 'text.primary'}
              noWrap
            >
              {params.row.objet || 'Sans objet'}
            </Typography>
            {params.row.priorite === 'urgente' && (
              <Chip
                label="Urgent"
                size="small"
                color="error"
                sx={{ height: 18, fontSize: '0.6rem', mt: 0.5 }}
              />
            )}
          </Box>
        ),
      },
      {
        field: 'sender',
        headerName: 'Expéditeur',
        flex: 1,
        minWidth: 150,
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <Typography
            variant="body2"
            fontWeight={!params.row.isRead ? 600 : 400}
            color={!params.row.isRead ? 'text.primary' : 'text.secondary'}
          >
            {params.row.sender}
          </Typography>
        ),
      },
      {
        field: 'receiver',
        headerName: 'Destinataire',
        flex: 1,
        minWidth: 150,
        valueGetter: (value) => (value as Courrier['receiver'])?.email || 'Non spécifié',
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <Typography
            variant="body2"
            fontWeight={!params.row.isRead ? 600 : 400}
            color={!params.row.isRead ? 'text.primary' : 'text.secondary'}
            noWrap
          >
            {params.row.receiver?.email || 'Non spécifié'}
          </Typography>
        ),
      },
      {
        field: 'pertinance',
        headerName: 'Priorité',
        width: 110,
        type: 'singleSelect',
        valueOptions: Object.keys(priorityConfig),
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <PriorityChip priority={params.row.pertinance} />
        ),
      },
      {
        field: 'status',
        headerName: 'Statut',
        width: 110,
        type: 'singleSelect',
        valueOptions: Object.keys(statusConfig),
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <StatusChip status={params.row.status} />
        ),
      },
      {
        field: 'dateCreation',
        headerName: 'Date',
        width: 120,
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <Typography
            variant="body2"
            fontWeight={!params.row.isRead ? 600 : 400}
            color={!params.row.isRead ? 'text.primary' : 'text.secondary'}
          >
            {params.row.dateCreation}
          </Typography>
        ),
      },
      {
        field: 'actions',
        headerName: 'Actions',
        width: 140,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'right',
        headerAlign: 'right',
        renderCell: (params: GridRenderCellParams<Courrier>) => (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {!params.row.isRead && (
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.6rem',
                  color: '#099F69',
                  fontWeight: 500,
                  alignSelf: 'center',
                  mr: 0.5,
                }}
              >
                NOUVEAU
              </Typography>
            )}
            <Tooltip title="Répondre">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onReply(params.row);
                }}
              >
                <Reply fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Transférer">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onForward(params.row);
                }}
              >
                <Forward fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Plus d'options">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onMenuOpen(e, params.row);
                }}
              >
                <MoreVert fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ],
    [onToggleStar, onReply, onForward, onMenuOpen]
  );

  // Modèle de pagination
  const paginationModel = useMemo(
    () => ({
      page: meta?.page || 0,
      pageSize: meta?.size || 25,
    }),
    [meta]
  );

  return (
    <GenericDataGrid<Courrier>
      rows={courriers}
      columns={columns}
      getRowId={(row) => row.id}
      loading={isLoading}
      // Sélection
      checkboxSelection={false}
      rowSelectionModel={{ type: 'include', ids: new Set(selectedIds) }}
      onRowSelectionModelChange={handleSelectionChange}
      // Pagination
      paginationMode="server"
      rowCount={meta?.totalElements}
      paginationModel={paginationModel}
      onPaginationModelChange={handlePaginationChange}
      pageSizeOptions={[10, 20, 50, 100]}
      // Événements
      onRowClick={onView}
      // Filtres
      filterMode="client"
      showQuickFilter
      quickFilterPlaceholder="Rechercher un courrier..."
      // Toolbar
      showToolbar
      showColumnsButton
      showFilterButton
      showExportButton={false}
      // Style
      height={600}
      density="standard"
      // Responsive
      hideOnMobile={['sender', 'receiver', 'dateCreation']}
      hideOnTablet={['receiver', 'dateCreation']}
      // État vide
      emptyMessage="Aucun courrier trouvé"
      emptyDescription="Les courriers apparaîtront ici une fois créés"
      // Style personnalisé pour les lignes non lues
      sx={{
        '& .MuiDataGrid-row': {
          '&[data-id]': {
            // Le style sera appliqué via getRowClassName si nécessaire
          },
        },
      }}
    />
  );
}

export default CourrierDataGrid;
