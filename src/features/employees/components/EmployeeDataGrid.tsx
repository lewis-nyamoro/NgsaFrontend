/**
 * @fileoverview Employee DataGrid Component
 * Tableau des employés utilisant GenericDataGrid avec filtres MUI intégrés
 */

'use client';

import React, { useMemo, useCallback } from 'react';
import { GridColDef, GridRowSelectionModel, GridPaginationModel, GridRenderCellParams } from '@mui/x-data-grid';
import {
  Box,
  Typography,
  Avatar,
  alpha,
} from '@mui/material';
import { Visibility, Edit, Delete } from '@mui/icons-material';
import { GenericDataGrid, RowAction, createChipColumn } from '@/components/common/tables/GenericDataGrid';
import { StatusBadge, StatusVariant } from '@/components/ui';
import { Employee, getFullName, getInitials, getStatusConfig } from '../types';
import { formatDate } from '@/core/utils';

// ============================================
// TYPES
// ============================================

export interface EmployeeDataGridProps {
  /** Liste des employés */
  employees: Employee[];
  /** Nombre total d'employés (pour pagination serveur) */
  totalCount: number;
  /** État de chargement */
  loading?: boolean;
  /** Page actuelle */
  page?: number;
  /** Taille de page */
  rowsPerPage?: number;
  /** IDs sélectionnés */
  selectedIds?: string[];
  // Callbacks
  onView?: (employee: Employee) => void;
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
  onAdd?: () => void;
  onSelectionChange?: (ids: string[]) => void;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
}

// ============================================
// CONSTANTES
// ============================================

const statusToVariant: Record<string, StatusVariant> = {
  actif: 'success',
  conge: 'warning',
  mission: 'info',
  inactif: 'neutral',
  suspendu: 'error',
};

// ============================================
// COMPOSANT
// ============================================

export function EmployeeDataGrid({
  employees,
  totalCount,
  loading = false,
  page = 0,
  rowsPerPage = 25,
  selectedIds = [],
  onView,
  onEdit,
  onDelete,
  onSelectionChange,
  onPageChange,
  onRowsPerPageChange,
}: EmployeeDataGridProps) {
  
  // Gestion de la sélection
  const handleSelectionChange = useCallback(
    (selection: GridRowSelectionModel) => {
      // MUI DataGrid v8: selection.ids contient les IDs sélectionnés
      const ids = Array.from(selection.ids) as string[];
      onSelectionChange?.(ids);
    },
    [onSelectionChange]
  );

  // Gestion de la pagination
  const handlePaginationChange = useCallback(
    (model: GridPaginationModel) => {
      if (model.page !== page) {
        onPageChange?.(model.page);
      }
      if (model.pageSize !== rowsPerPage) {
        onRowsPerPageChange?.(model.pageSize);
      }
    },
    [page, rowsPerPage, onPageChange, onRowsPerPageChange]
  );

  // Actions par ligne
  const rowActions: RowAction<Employee>[] = useMemo(
    () => [
      ...(onView
        ? [{
            id: 'view',
            icon: <Visibility fontSize="small" />,
            label: 'Voir',
            onClick: onView,
          }]
        : []),
      ...(onEdit
        ? [{
            id: 'edit',
            icon: <Edit fontSize="small" />,
            label: 'Modifier',
            onClick: onEdit,
          }]
        : []),
      ...(onDelete
        ? [{
            id: 'delete',
            icon: <Delete fontSize="small" />,
            label: 'Supprimer',
            color: 'error' as const,
            onClick: onDelete,
          }]
        : []),
    ],
    [onView, onEdit, onDelete]
  );

  // Définition des colonnes
  const columns: GridColDef<Employee>[] = useMemo(
    () => [
      {
        field: 'name',
        headerName: 'Employé',
        flex: 1.5,
        minWidth: 200,
        valueGetter: (_, row) => getFullName(row),
        renderCell: (params: GridRenderCellParams<Employee>) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              src={params.row.avatar}
              sx={{
                width: 36,
                height: 36,
                bgcolor: alpha('#3385F0', 0.1),
                color: '#3385F0',
                fontSize: '0.85rem',
              }}
            >
              {getInitials(params.row)}
            </Avatar>
            <Box>
              <Typography variant="body2" fontWeight={500}>
                {getFullName(params.row)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {params.row.phone || '-'}
              </Typography>
            </Box>
          </Box>
        ),
      },
      {
        field: 'position',
        headerName: 'Poste',
        flex: 1,
        minWidth: 150,
      },
      {
        field: 'department',
        headerName: 'Département',
        flex: 1,
        minWidth: 150,
      },
      {
        field: 'email',
        headerName: 'Email',
        flex: 1,
        minWidth: 180,
        renderCell: (params) => (
          <Typography variant="body2" color="text.secondary" noWrap>
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'hireDate',
        headerName: "Date d'embauche",
        width: 130,
        type: 'date',
        valueGetter: (value) => (value ? new Date(value as string) : null),
        renderCell: (params) => (
          <Typography variant="body2" color="text.secondary">
            {params.row.hireDate ? formatDate(params.row.hireDate) : '-'}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'Statut',
        width: 120,
        type: 'singleSelect',
        valueOptions: ['actif', 'conge', 'mission', 'inactif', 'suspendu'],
        renderCell: (params: GridRenderCellParams<Employee>) => {
          const statusConfig = getStatusConfig(params.row.status);
          return (
            <StatusBadge
              status={statusToVariant[params.row.status] || 'neutral'}
              label={statusConfig.label}
            />
          );
        },
      },
    ],
    []
  );

  // Modèle de pagination
  const paginationModel = useMemo(
    () => ({ page, pageSize: rowsPerPage }),
    [page, rowsPerPage]
  );

  return (
    <GenericDataGrid<Employee>
      rows={employees}
      columns={columns}
      getRowId={(row) => row.id}
      loading={loading}
      // Sélection
      checkboxSelection
      rowSelectionModel={{ type: 'include', ids: new Set(selectedIds) }}
      onRowSelectionModelChange={handleSelectionChange}
      // Pagination
      paginationMode="server"
      rowCount={totalCount}
      paginationModel={paginationModel}
      onPaginationModelChange={handlePaginationChange}
      pageSizeOptions={[10, 25, 50]}
      // Actions
      rowActions={rowActions}
      onRowClick={onView}
      // Filtres
      filterMode="client"
      showQuickFilter
      quickFilterPlaceholder="Rechercher un employé..."
      // Toolbar
      showToolbar
      showColumnsButton
      showFilterButton
      showExportButton
      // Style
      height={600}
      density="standard"
      // Responsive
      hideOnMobile={['email', 'hireDate', 'department']}
      hideOnTablet={['hireDate']}
      // État vide
      emptyMessage="Aucun employé"
      emptyDescription="Ajoutez votre premier employé pour commencer"
    />
  );
}

export default EmployeeDataGrid;
