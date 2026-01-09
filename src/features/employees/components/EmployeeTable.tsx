'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Checkbox,
  Avatar,
  Box,
  Typography,
  IconButton,
  Tooltip,
  Paper,
  alpha,
} from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import { StatusBadge, StatusVariant, NoDataState, NoSearchResultsState } from '@/components/ui';
import { Employee, getFullName, getInitials, getStatusConfig } from '../types';
import { formatDate } from '@/core/utils';
import { UseTableReturn } from '@/core/hooks';

// ============================================
// TYPES
// ============================================

export interface EmployeeTableProps {
  employees: Employee[];
  totalCount: number;
  table: UseTableReturn;
  onView?: (employee: Employee) => void;
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
  onAdd?: () => void;
  loading?: boolean;
  hasSearch?: boolean;
}

// ============================================
// STATUS MAPPING
// ============================================

const statusToVariant: Record<string, StatusVariant> = {
  actif: 'success',
  conge: 'warning',
  mission: 'info',
  inactif: 'neutral',
  suspendu: 'error',
};

// ============================================
// COLUMNS
// ============================================

const columns = [
  { id: 'name', label: 'Employé', sortable: true },
  { id: 'position', label: 'Poste', sortable: true },
  { id: 'department', label: 'Département', sortable: true },
  { id: 'email', label: 'Email', sortable: false },
  { id: 'hireDate', label: 'Date d\'embauche', sortable: true },
  { id: 'status', label: 'Statut', sortable: true },
  { id: 'actions', label: 'Actions', sortable: false, align: 'right' as const },
];

// ============================================
// COMPONENT
// ============================================

export function EmployeeTable({
  employees,
  totalCount,
  table,
  onView,
  onEdit,
  onDelete,
  onAdd,
  loading = false,
  hasSearch = false,
}: EmployeeTableProps) {
  // Empty state
  if (!loading && employees.length === 0) {
    if (hasSearch || table.hasActiveFilters) {
      return (
        <Paper sx={{ p: 2 }}>
          <NoSearchResultsState onAction={table.reset} />
        </Paper>
      );
    }
    return (
      <Paper sx={{ p: 2 }}>
        <NoDataState onAction={onAdd} actionLabel="Ajouter un employé" />
      </Paper>
    );
  }

  return (
    <Paper>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={table.isIndeterminate(employees.length)}
                  checked={table.isAllSelected(employees.length)}
                  onChange={() => table.handleSelectAll(employees.map((e) => e.id))}
                />
              </TableCell>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align}
                  sortDirection={table.orderBy === column.id ? table.order : false}
                >
                  {column.sortable ? (
                    <TableSortLabel
                      active={table.orderBy === column.id}
                      direction={table.orderBy === column.id ? table.order : 'asc'}
                      onClick={() => table.handleSort(column.id)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.map((employee) => {
              const isSelected = table.isSelected(employee.id);
              const statusConfig = getStatusConfig(employee.status);

              return (
                <TableRow
                  key={employee.id}
                  hover
                  selected={isSelected}
                  onClick={() => onView?.(employee)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isSelected}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => table.handleSelect(employee.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        src={employee.avatar}
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: alpha('#3385F0', 0.1),
                          color: '#3385F0',
                          fontSize: '0.85rem',
                        }}
                      >
                        {getInitials(employee)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {getFullName(employee)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {employee.phone || '-'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{employee.position}</TableCell>
                  <TableCell>{employee.department}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{employee.email}</Typography>
                  </TableCell>
                  <TableCell>{formatDate(employee.hireDate)}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={statusToVariant[employee.status] || 'neutral'}
                      label={statusConfig.label}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                      <Tooltip title="Voir">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            onView?.(employee);
                          }}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Modifier">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit?.(employee);
                          }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete?.(employee);
                          }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalCount}
        page={table.page}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.handleChangePage}
        onRowsPerPageChange={table.handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage="Lignes par page"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
      />
    </Paper>
  );
}
