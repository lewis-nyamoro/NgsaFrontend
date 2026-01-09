/**
 * @fileoverview Table State Hook
 * Hook for managing table state (pagination, sorting, selection, filters)
 */

import { useState, useCallback, useMemo } from 'react';
import { useDebounce } from './useDebounce';

// ============================================
// TYPES
// ============================================

export interface TableState<TFilter = Record<string, unknown>> {
  page: number;
  rowsPerPage: number;
  orderBy: string;
  order: 'asc' | 'desc';
  selected: (string | number)[];
  search: string;
  filters: TFilter;
}

export interface UseTableOptions<TFilter = Record<string, unknown>> {
  initialPage?: number;
  initialRowsPerPage?: number;
  initialOrderBy?: string;
  initialOrder?: 'asc' | 'desc';
  initialFilters?: TFilter;
  rowsPerPageOptions?: number[];
  searchDebounce?: number;
}

export interface UseTableReturn<TFilter = Record<string, unknown>> {
  // State
  state: TableState<TFilter>;
  debouncedSearch: string;
  
  // Pagination
  page: number;
  rowsPerPage: number;
  setPage: (page: number) => void;
  setRowsPerPage: (rowsPerPage: number) => void;
  handleChangePage: (event: unknown, newPage: number) => void;
  handleChangeRowsPerPage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  
  // Sorting
  orderBy: string;
  order: 'asc' | 'desc';
  setOrderBy: (field: string) => void;
  setOrder: (order: 'asc' | 'desc') => void;
  handleSort: (field: string) => void;
  
  // Selection
  selected: (string | number)[];
  isSelected: (id: string | number) => boolean;
  isAllSelected: (totalRows: number) => boolean;
  isIndeterminate: (totalRows: number) => boolean;
  handleSelect: (id: string | number) => void;
  handleSelectAll: (ids: (string | number)[]) => void;
  clearSelection: () => void;
  
  // Search
  search: string;
  setSearch: (search: string) => void;
  clearSearch: () => void;
  
  // Filters
  filters: TFilter;
  setFilters: (filters: TFilter) => void;
  setFilter: <K extends keyof TFilter>(key: K, value: TFilter[K]) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  
  // Reset
  reset: () => void;
  
  // Query params (for API calls)
  queryParams: {
    page: number;
    limit: number;
    search: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    filters: TFilter;
  };
}

// ============================================
// HOOK
// ============================================

export function useTable<TFilter = Record<string, unknown>>(
  options: UseTableOptions<TFilter> = {}
): UseTableReturn<TFilter> {
  const {
    initialPage = 0,
    initialRowsPerPage = 10,
    initialOrderBy = '',
    initialOrder = 'asc',
    initialFilters = {} as TFilter,
    searchDebounce = 300,
  } = options;

  // State
  const [page, setPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [orderBy, setOrderBy] = useState(initialOrderBy);
  const [order, setOrder] = useState<'asc' | 'desc'>(initialOrder);
  const [selected, setSelected] = useState<(string | number)[]>([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TFilter>(initialFilters);

  const debouncedSearch = useDebounce(search, searchDebounce);

  // Pagination handlers
  const handleChangePage = useCallback((_: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleChangeRowsPerPage = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setRowsPerPage(parseInt(event.target.value, 10));
      setPage(0);
    },
    []
  );

  // Sorting handlers
  const handleSort = useCallback(
    (field: string) => {
      const isAsc = orderBy === field && order === 'asc';
      setOrder(isAsc ? 'desc' : 'asc');
      setOrderBy(field);
    },
    [orderBy, order]
  );

  // Selection handlers
  const isSelected = useCallback(
    (id: string | number) => selected.includes(id),
    [selected]
  );

  const isAllSelected = useCallback(
    (totalRows: number) => totalRows > 0 && selected.length === totalRows,
    [selected]
  );

  const isIndeterminate = useCallback(
    (totalRows: number) => selected.length > 0 && selected.length < totalRows,
    [selected]
  );

  const handleSelect = useCallback((id: string | number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelectAll = useCallback((ids: (string | number)[]) => {
    setSelected((prev) => (prev.length === ids.length ? [] : ids));
  }, []);

  const clearSelection = useCallback(() => {
    setSelected([]);
  }, []);

  // Search handlers
  const clearSearch = useCallback(() => {
    setSearch('');
    setPage(0);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(0);
  }, []);

  // Filter handlers
  const setFilter = useCallback(<K extends keyof TFilter>(key: K, value: TFilter[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(initialFilters);
    setPage(0);
  }, [initialFilters]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters as Record<string, unknown>).some(
      (value) => value !== undefined && value !== null && value !== ''
    );
  }, [filters]);

  // Reset all state
  const reset = useCallback(() => {
    setPage(initialPage);
    setRowsPerPage(initialRowsPerPage);
    setOrderBy(initialOrderBy);
    setOrder(initialOrder);
    setSelected([]);
    setSearch('');
    setFilters(initialFilters);
  }, [initialPage, initialRowsPerPage, initialOrderBy, initialOrder, initialFilters]);

  // Combined state
  const state = useMemo<TableState<TFilter>>(
    () => ({
      page,
      rowsPerPage,
      orderBy,
      order,
      selected,
      search,
      filters,
    }),
    [page, rowsPerPage, orderBy, order, selected, search, filters]
  );

  // Query params for API
  const queryParams = useMemo(
    () => ({
      page: page + 1, // API usually expects 1-indexed pages
      limit: rowsPerPage,
      search: debouncedSearch,
      sortBy: orderBy,
      sortOrder: order,
      filters,
    }),
    [page, rowsPerPage, debouncedSearch, orderBy, order, filters]
  );

  return {
    state,
    debouncedSearch,
    
    // Pagination
    page,
    rowsPerPage,
    setPage,
    setRowsPerPage,
    handleChangePage,
    handleChangeRowsPerPage,
    
    // Sorting
    orderBy,
    order,
    setOrderBy,
    setOrder,
    handleSort,
    
    // Selection
    selected,
    isSelected,
    isAllSelected,
    isIndeterminate,
    handleSelect,
    handleSelectAll,
    clearSelection,
    
    // Search
    search,
    setSearch: handleSearchChange,
    clearSearch,
    
    // Filters
    filters,
    setFilters,
    setFilter,
    clearFilters,
    hasActiveFilters,
    
    // Reset
    reset,
    
    // Query params
    queryParams,
  };
}
