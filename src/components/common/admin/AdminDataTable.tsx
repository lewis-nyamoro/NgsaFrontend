/**
 * @fileoverview Admin Data Table Component
 * Generic responsive table for administration interfaces
 */

'use client';

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  IconButton,
  Tooltip,
  Chip,
  useTheme,
  alpha,
  useMediaQuery,
  Card,
  CardContent,
  Typography,
  Stack,
  Skeleton,
} from '@mui/material';
import { Edit, Delete, MoreVert } from '@mui/icons-material';
import { useState } from 'react';
import { CardSkeleton } from '../loaders/CardSkeleton';
import { TableSkeleton } from '../loaders/TableSkeleton';

export interface Column<T> {
  id: keyof T | string;
  label: string;
  minWidth?: number;
  align?: 'left' | 'right' | 'center';
  format?: (value: any, row: T) => React.ReactNode;
  hideOnMobile?: boolean;
}

export interface AdminDataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onRowClick?: (row: T) => void;
  getRowId: (row: T) => string;
  emptyMessage?: string;
  loading?: boolean;
}

export function AdminDataTable<T extends Record<string, any>>({
  columns,
  data,
  onEdit,
  onDelete,
  onRowClick,
  getRowId,
  emptyMessage = 'Aucune donnée disponible',
  loading = false,
}: AdminDataTableProps<T>) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const paginatedData = data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Mobile Card View
  if (isMobile) {
    return (
      <Box>
        {loading ? (
          <CardSkeleton count={rowsPerPage} fields={columns.filter(c => !c.hideOnMobile).length} showActions={!!(onEdit || onDelete)} />
        ) : paginatedData.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography color="text.secondary">{emptyMessage}</Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            {paginatedData.map((row) => (
              <Card
                key={getRowId(row)}
                sx={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  '&:hover': onRowClick
                    ? {
                        bgcolor: alpha(theme.palette.primary.main, 0.04),
                        transform: 'translateY(-2px)',
                        boxShadow: theme.shadows[4],
                      }
                    : {},
                  transition: 'all 0.2s',
                }}
                onClick={() => onRowClick?.(row)}
              >
                <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                  {columns
                    .filter((col) => !col.hideOnMobile)
                    .map((column) => {
                      const value = row[column.id as keyof T];
                      return (
                        <Box key={String(column.id)} sx={{ mb: 1.5, '&:last-of-type': { mb: 0 } }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" sx={{ mb: 0.5 }}>
                            {column.label}
                          </Typography>
                          <Box>
                            {column.format ? column.format(value, row) : (
                              <Typography variant="body2">{value || '—'}</Typography>
                            )}
                          </Box>
                        </Box>
                      );
                    })}
                  {(onEdit || onDelete) && (
                    <Box sx={{ display: 'flex', gap: 1, mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                      {onEdit && (
                        <Tooltip title="Modifier">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(row);
                            }}
                            sx={{ color: 'primary.main' }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {onDelete && (
                        <Tooltip title="Supprimer">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(row);
                            }}
                            sx={{ color: 'error.main' }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
        <Box sx={{ mt: 2 }}>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={data.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
            sx={{
              '.MuiTablePagination-toolbar': {
                flexWrap: 'wrap',
                minHeight: 'auto',
                py: 1,
              },
              '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                fontSize: '0.75rem',
              },
            }}
          />
        </Box>
      </Box>
    );
  }

  // Desktop/Tablet Table View
  const visibleColumns = isTablet 
    ? columns.filter((col) => !col.hideOnMobile)
    : columns;

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer 
        sx={{ 
          maxHeight: 600,
          overflowX: 'auto',
          '&::-webkit-scrollbar': {
            height: 8,
          },
          '&::-webkit-scrollbar-track': {
            bgcolor: 'grey.100',
          },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'grey.400',
            borderRadius: 1,
            '&:hover': {
              bgcolor: 'grey.500',
            },
          },
        }}
      >
        <Table stickyHeader sx={{ minWidth: isTablet ? 650 : 800 }}>
          <TableHead>
            <TableRow>
              {visibleColumns.map((column) => (
                <TableCell
                  key={String(column.id)}
                  align={column.align}
                  style={{ minWidth: isTablet ? undefined : column.minWidth }}
                  sx={{
                    bgcolor: theme.palette.mode === 'dark' ? 'background.paper' : 'grey.50',
                    fontWeight: 700,
                    fontSize: isTablet ? '0.8125rem' : '0.875rem',
                    whiteSpace: 'nowrap',
                    px: isTablet ? 1.5 : 2,
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
              {(onEdit || onDelete) && (
                <TableCell
                  align="center"
                  sx={{
                    bgcolor: theme.palette.mode === 'dark' ? 'background.paper' : 'grey.50',
                    fontWeight: 700,
                    fontSize: isTablet ? '0.8125rem' : '0.875rem',
                    whiteSpace: 'nowrap',
                    px: isTablet ? 1.5 : 2,
                    width: isTablet ? 100 : 120,
                  }}
                >
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <>
                {Array.from({ length: rowsPerPage }).map((_, index) => (
                  <TableRow key={index}>
                    {visibleColumns.map((col, colIndex) => (
                      <TableCell key={colIndex} sx={{ px: isTablet ? 1.5 : 2 }}>
                        <Skeleton variant="text" width={colIndex === 0 ? '90%' : '70%'} />
                      </TableCell>
                    ))}
                    {(onEdit || onDelete) && (
                      <TableCell align="center" sx={{ px: isTablet ? 1.5 : 2 }}>
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          <Skeleton variant="circular" width={32} height={32} />
                          <Skeleton variant="circular" width={32} height={32} />
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </>
            ) : paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length + 1} align="center" sx={{ py: 8 }}>
                  <Typography color="text.secondary">{emptyMessage}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row) => (
                <TableRow
                  hover
                  key={getRowId(row)}
                  onClick={() => onRowClick?.(row)}
                  sx={{
                    cursor: onRowClick ? 'pointer' : 'default',
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.04),
                    },
                  }}
                >
                  {visibleColumns.map((column) => {
                    const value = row[column.id as keyof T];
                    return (
                      <TableCell 
                        key={String(column.id)} 
                        align={column.align}
                        sx={{
                          px: isTablet ? 1.5 : 2,
                          fontSize: isTablet ? '0.8125rem' : '0.875rem',
                        }}
                      >
                        {column.format ? column.format(value, row) : (value || '—')}
                      </TableCell>
                    );
                  })}
                  {(onEdit || onDelete) && (
                    <TableCell 
                      align="center"
                      sx={{ px: isTablet ? 1.5 : 2 }}
                    >
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        {onEdit && (
                          <Tooltip title="Modifier">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEdit(row);
                              }}
                              sx={{ color: 'primary.main' }}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {onDelete && (
                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(row);
                              }}
                              sx={{ color: 'error.main' }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={data.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Lignes par page"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
        sx={{
          '.MuiTablePagination-toolbar': {
            px: isTablet ? 1.5 : 2,
          },
        }}
      />
    </Paper>
  );
}
