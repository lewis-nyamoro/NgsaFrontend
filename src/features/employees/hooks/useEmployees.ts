/**
 * @fileoverview Employee Feature Hooks
 */

import { useMemo, useCallback } from 'react';
import { useCrud, useTable, useDisclosure, useModalWithData, QUERY_KEYS } from '@/core';
import { API_ENDPOINTS } from '@/core/api';
import { Employee, EmployeeCreate, EmployeeUpdate, EmployeeStatus } from '../types';

// ============================================
// MAIN HOOK
// ============================================

export interface UseEmployeesOptions {
  initialDepartment?: string;
  initialStatus?: EmployeeStatus;
}

export function useEmployees(options: UseEmployeesOptions = {}) {
  const { initialDepartment, initialStatus } = options;

  // Table state
  const table = useTable<{ department?: string; status?: EmployeeStatus }>({
    initialFilters: {
      department: initialDepartment,
      status: initialStatus,
    },
  });

  // CRUD operations
  const crud = useCrud<Employee, EmployeeCreate, EmployeeUpdate>({
    baseUrl: API_ENDPOINTS.hr.employees.list,
    queryKey: QUERY_KEYS.employees,
  });

  // Modals
  const createModal = useDisclosure();
  const editModal = useModalWithData<Employee>();
  const deleteModal = useModalWithData<Employee>();
  const viewModal = useModalWithData<Employee>();

  // Filtered data
  const filteredData = useMemo(() => {
    let result = crud.data;

    // Search filter
    if (table.debouncedSearch) {
      const search = table.debouncedSearch.toLowerCase();
      result = result.filter(
        (emp) =>
          emp.firstName.toLowerCase().includes(search) ||
          emp.lastName.toLowerCase().includes(search) ||
          emp.email.toLowerCase().includes(search) ||
          emp.position.toLowerCase().includes(search)
      );
    }

    // Department filter
    if (table.filters.department) {
      result = result.filter((emp) => emp.department === table.filters.department);
    }

    // Status filter
    if (table.filters.status) {
      result = result.filter((emp) => emp.status === table.filters.status);
    }

    // Sorting
    if (table.orderBy) {
      result = [...result].sort((a, b) => {
        const aVal = a[table.orderBy as keyof Employee];
        const bVal = b[table.orderBy as keyof Employee];
        
        if (aVal === undefined || bVal === undefined) return 0;
        if (aVal < bVal) return table.order === 'asc' ? -1 : 1;
        if (aVal > bVal) return table.order === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [crud.data, table.debouncedSearch, table.filters, table.orderBy, table.order]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const start = table.page * table.rowsPerPage;
    return filteredData.slice(start, start + table.rowsPerPage);
  }, [filteredData, table.page, table.rowsPerPage]);

  // Stats
  const stats = useMemo(() => {
    const total = crud.data.length;
    const active = crud.data.filter((e) => e.status === 'actif').length;
    const onLeave = crud.data.filter((e) => e.status === 'conge').length;
    const onMission = crud.data.filter((e) => e.status === 'mission').length;

    return { total, active, onLeave, onMission };
  }, [crud.data]);

  // Handlers
  const handleCreate = useCallback(
    async (data: EmployeeCreate) => {
      await crud.create(data);
      createModal.close();
    },
    [crud, createModal]
  );

  const handleUpdate = useCallback(
    async (data: EmployeeUpdate) => {
      if (editModal.data) {
        await crud.update(editModal.data.id, data);
        editModal.close();
      }
    },
    [crud, editModal]
  );

  const handleDelete = useCallback(async () => {
    if (deleteModal.data) {
      await crud.remove(deleteModal.data.id);
      deleteModal.close();
    }
  }, [crud, deleteModal]);

  return {
    // Data
    employees: paginatedData,
    allEmployees: crud.data,
    filteredCount: filteredData.length,
    totalCount: crud.data.length,
    stats,

    // Loading states
    isLoading: crud.isLoading,
    isCreating: crud.isCreating,
    isUpdating: crud.isUpdating,
    isDeleting: crud.isDeleting,

    // Table
    table,

    // Modals
    createModal,
    editModal,
    deleteModal,
    viewModal,

    // Actions
    handleCreate,
    handleUpdate,
    handleDelete,
    refresh: crud.refresh,
  };
}
