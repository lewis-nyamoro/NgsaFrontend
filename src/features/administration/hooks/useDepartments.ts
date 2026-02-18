/**
 * @fileoverview Departments Hook - Architecture Hybride
 * React Query pour le fetching intelligent + Redux pour le cache global
 */

'use client';

import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { departmentService } from '../services/departmentService';
import {
  fetchDepartments,
  fetchDepartmentById,
  fetchDefaultDepartment,
  syncDepartments,
  upsertDepartment,
  removeDepartment,
  selectDepartments,
  selectDepartmentById,
  selectDefaultDepartment,
  selectDepartmentsLoading,
  selectDepartmentsError,
  selectIsDepartmentsCacheValid,
  selectDepartmentOptions,
} from '@/store/slices/departmentsSlice';
import type { Department, CreateDepartmentDTO, UpdateDepartmentDTO } from '../types';
import { QUERY_KEYS } from '@/core/constants';

// ============================================
// TYPES
// ============================================

export interface UseDepartmentsOptions {
  autoFetch?: boolean; // Fetch automatique au montage
  syncInterval?: number; // Intervalle de sync en ms (0 = désactivé)
}

export interface UseDepartmentsReturn {
  // Données
  departments: Department[];
  departmentOptions: Array<{ value: string; label: string; code: string; color?: string }>;
  defaultDepartment: Department | null;
  
  // États
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  isCacheValid: boolean;
  
  // Actions
  refetch: () => void;
  syncNow: () => void;
  getDepartmentById: (id: string) => Department | undefined;
  
  // Mutations
  createDepartment: (data: CreateDepartmentDTO) => Promise<Department>;
  updateDepartment: (id: string, data: UpdateDepartmentDTO) => Promise<Department>;
  deleteDepartment: (id: string) => Promise<void>;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
}

// ============================================
// HOOK PRINCIPAL
// ============================================

export function useDepartments(options: UseDepartmentsOptions = {}): UseDepartmentsReturn {
  const { autoFetch = true, syncInterval = 0 } = options;
  
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  // ============================================
  // REDUX STATE (Cache Global)
  // ============================================
  
  const departments = useAppSelector(selectDepartments);
  const defaultDepartment = useAppSelector(selectDefaultDepartment);
  const departmentOptions = useAppSelector(selectDepartmentOptions);
  const isLoadingRedux = useAppSelector(selectDepartmentsLoading);
  const errorRedux = useAppSelector(selectDepartmentsError);
  const isCacheValid = useAppSelector(selectIsDepartmentsCacheValid);

  // ============================================
  // REACT QUERY (Fetching Intelligent)
  // ============================================

  /**
   * Query principale - Synchronise avec Redux
   */
  const {
    data: queryData,
    isLoading: isLoadingQuery,
    error: errorQuery,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: QUERY_KEYS.departments,
    queryFn: async () => {
      // Fetch via service
      const data = await departmentService.getAll();
      
      // Synchroniser avec Redux immédiatement
      dispatch(fetchDepartments.fulfilled(data, '', undefined));
      
      return data;
    },
    staleTime: 5 * 60 * 1000, // Cache React Query 5 minutes
    refetchInterval: syncInterval > 0 ? syncInterval : false,
    refetchOnWindowFocus: false,
    enabled: autoFetch,
  });

  /**
   * Sync silencieux en arrière-plan
   */
  const syncNow = () => {
    dispatch(syncDepartments());
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departments });
  };

  // ============================================
  // MUTATIONS
  // ============================================

  /**
   * Create department
   */
  const createMutation = useMutation({
    mutationFn: (data: CreateDepartmentDTO) => departmentService.create(data),
    onSuccess: (newDepartment) => {
      // 1. Mettre à jour Redux
      dispatch(upsertDepartment(newDepartment));
      
      // 2. Invalider React Query
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departments });
    },
  });

  /**
   * Update department
   */
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDepartmentDTO }) =>
      departmentService.update(id, data),
    onSuccess: (updatedDepartment) => {
      // 1. Mettre à jour Redux
      dispatch(upsertDepartment(updatedDepartment));
      
      // 2. Invalider React Query
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departments });
    },
  });

  /**
   * Delete department
   */
  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentService.delete(id),
    onSuccess: (_, id) => {
      // 1. Supprimer de Redux
      dispatch(removeDepartment(id));
      
      // 2. Invalider React Query
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departments });
    },
  });

  // ============================================
  // HELPERS
  // ============================================

  /**
   * Get department by ID (depuis Redux cache)
   */
  const getDepartmentById = (id: string): Department | undefined => {
    return departments.find(d => d.id === id);
  };

  /**
   * Refetch manuel
   */
  const refetch = () => {
    dispatch(fetchDepartments());
    refetchQuery();
  };

  // ============================================
  // COMPUTED VALUES
  // ============================================

  // Combiner les états de chargement
  const isLoading = isLoadingRedux || isLoadingQuery;
  
  // Combiner les erreurs
  const error = errorRedux || (errorQuery as Error)?.message || null;

  // ============================================
  // RETURN
  // ============================================

  return {
    // Données (depuis Redux)
    departments,
    departmentOptions,
    defaultDepartment,
    
    // États
    isLoading,
    isSyncing: false, // TODO: Ajouter isSyncing depuis Redux si nécessaire
    error,
    isCacheValid,
    
    // Actions
    refetch,
    syncNow,
    getDepartmentById,
    
    // Mutations
    createDepartment: createMutation.mutateAsync,
    updateDepartment: (id, data) => updateMutation.mutateAsync({ id, data }),
    deleteDepartment: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

// ============================================
// HOOK POUR UN DÉPARTEMENT SPÉCIFIQUE
// ============================================

export function useDepartment(id: string) {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  
  // Redux cache
  const department = useAppSelector(state => selectDepartmentById(state, id));
  
  // React Query pour fetch si pas dans cache
  const { data, isLoading, error } = useQuery({
    queryKey: [...QUERY_KEYS.departments, id],
    queryFn: async () => {
      const data = await departmentService.getById(id);
      
      // Synchroniser avec Redux
      dispatch(upsertDepartment(data));
      
      return data;
    },
    enabled: !!id && !department, // Fetch seulement si pas dans Redux
    staleTime: 5 * 60 * 1000,
  });

  return {
    department: department || data,
    isLoading,
    error: error as Error | null,
  };
}

// ============================================
// HOOK POUR LE DÉPARTEMENT PAR DÉFAUT
// ============================================

export function useDefaultDepartment() {
  const dispatch = useAppDispatch();
  const defaultDepartment = useAppSelector(selectDefaultDepartment);
  
  const { data, isLoading, error } = useQuery({
    queryKey: [...QUERY_KEYS.departments, 'default'],
    queryFn: async () => {
      const data = await departmentService.getDefault();
      
      // Synchroniser avec Redux
      dispatch(fetchDefaultDepartment.fulfilled(data, '', undefined));
      
      return data;
    },
    enabled: !defaultDepartment,
    staleTime: 10 * 60 * 1000, // 10 minutes (change rarement)
  });

  return {
    defaultDepartment: defaultDepartment || data,
    isLoading,
    error: error as Error | null,
  };
}
