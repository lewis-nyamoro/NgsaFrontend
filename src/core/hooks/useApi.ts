/**
 * @fileoverview API Hooks with React Query
 * Reusable hooks for data fetching and mutations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
  QueryKey,
} from '@tanstack/react-query';
import { api, ApiError, ApiResponse } from '../api';
import { useCallback } from 'react';

// ============================================
// TYPES
// ============================================

export interface UseApiQueryOptions<TData, TError = ApiError>
  extends Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'> {
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
}

export interface UseApiMutationOptions<TData, TVariables, TError = ApiError>
  extends Omit<UseMutationOptions<TData, TError, TVariables>, 'mutationFn'> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: TError, variables: TVariables) => void;
}

// ============================================
// QUERY HOOK
// ============================================

/**
 * Generic hook for GET requests with caching
 */
export function useApiQuery<TData>(
  queryKey: QueryKey,
  url: string,
  options?: UseApiQueryOptions<TData>
) {
  return useQuery<TData, ApiError>({
    queryKey,
    queryFn: async () => {
      const response = await api.get<TData>(url);
      return response.data;
    },
    ...options,
  });
}

/**
 * Hook for paginated list queries
 */
export function usePaginatedQuery<TData>(
  queryKey: QueryKey,
  url: string,
  params: {
    page?: number;
    limit?: number;
    search?: string;
    filters?: Record<string, unknown>;
    sort?: { field: string; direction: 'asc' | 'desc' };
  },
  options?: UseApiQueryOptions<ApiResponse<TData[]>>
) {
  const queryParams = new URLSearchParams();
  
  if (params.page) queryParams.set('page', String(params.page));
  if (params.limit) queryParams.set('limit', String(params.limit));
  if (params.search) queryParams.set('search', params.search);
  if (params.sort) {
    queryParams.set('sortBy', params.sort.field);
    queryParams.set('sortOrder', params.sort.direction);
  }
  if (params.filters) {
    Object.entries(params.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.set(key, String(value));
      }
    });
  }

  const fullUrl = `${url}?${queryParams.toString()}`;

  return useQuery<ApiResponse<TData[]>, ApiError>({
    queryKey: [...queryKey, params],
    queryFn: async () => {
      const response = await api.get<ApiResponse<TData[]>>(fullUrl);
      return response.data;
    },
    ...options,
  });
}

// ============================================
// MUTATION HOOKS
// ============================================

/**
 * Generic hook for POST requests
 */
export function useApiPost<TData, TVariables>(
  url: string,
  options?: UseApiMutationOptions<TData, TVariables>
) {
  return useMutation<TData, ApiError, TVariables>({
    mutationFn: async (variables) => {
      const response = await api.post<TData>(url, variables);
      return response.data;
    },
    ...options,
  });
}

/**
 * Generic hook for PUT requests
 */
export function useApiPut<TData, TVariables>(
  url: string | ((variables: TVariables) => string),
  options?: UseApiMutationOptions<TData, TVariables>
) {
  return useMutation<TData, ApiError, TVariables>({
    mutationFn: async (variables) => {
      const endpoint = typeof url === 'function' ? url(variables) : url;
      const response = await api.put<TData>(endpoint, variables);
      return response.data;
    },
    ...options,
  });
}

/**
 * Generic hook for PATCH requests
 */
export function useApiPatch<TData, TVariables>(
  url: string | ((variables: TVariables) => string),
  options?: UseApiMutationOptions<TData, TVariables>
) {
  return useMutation<TData, ApiError, TVariables>({
    mutationFn: async (variables) => {
      const endpoint = typeof url === 'function' ? url(variables) : url;
      const response = await api.patch<TData>(endpoint, variables);
      return response.data;
    },
    ...options,
  });
}

/**
 * Generic hook for DELETE requests
 */
export function useApiDelete<TData = void, TVariables = string>(
  url: string | ((variables: TVariables) => string),
  options?: UseApiMutationOptions<TData, TVariables>
) {
  return useMutation<TData, ApiError, TVariables>({
    mutationFn: async (variables) => {
      const endpoint = typeof url === 'function' ? url(variables) : `${url}/${variables}`;
      const response = await api.delete<TData>(endpoint);
      return response.data;
    },
    ...options,
  });
}

// ============================================
// CRUD HOOK
// ============================================

export interface UseCrudOptions<TData, TCreate, TUpdate> {
  baseUrl: string;
  queryKey: QueryKey;
  idField?: string;
  onCreateSuccess?: (data: TData) => void;
  onUpdateSuccess?: (data: TData) => void;
  onDeleteSuccess?: () => void;
  onError?: (error: ApiError) => void;
}

/**
 * Complete CRUD hook with optimistic updates
 */
export function useCrud<
  TData extends { id: string | number },
  TCreate = Omit<TData, 'id'>,
  TUpdate = Partial<TCreate>
>(options: UseCrudOptions<TData, TCreate, TUpdate>) {
  const {
    baseUrl,
    queryKey,
    onCreateSuccess,
    onUpdateSuccess,
    onDeleteSuccess,
    onError,
  } = options;

  const queryClient = useQueryClient();

  // List query
  const listQuery = useApiQuery<TData[]>(queryKey, baseUrl);

  // Create mutation
  const createMutation = useMutation<TData, ApiError, TCreate>({
    mutationFn: async (data) => {
      const response = await api.post<TData>(baseUrl, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey });
      onCreateSuccess?.(data);
    },
    onError,
  });

  // Update mutation
  const updateMutation = useMutation<TData, ApiError, { id: string | number; data: TUpdate }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.put<TData>(`${baseUrl}/${id}`, data);
      return response.data;
    },
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey });

      // Snapshot previous value
      const previousData = queryClient.getQueryData<TData[]>(queryKey);

      // Optimistically update
      if (previousData) {
        queryClient.setQueryData<TData[]>(
          queryKey,
          previousData.map((item) =>
            item.id === id ? { ...item, ...data } : item
          )
        );
      }

      return { previousData };
    },
    onError: (err) => {
      // Invalidate to refetch correct data
      queryClient.invalidateQueries({ queryKey });
      onError?.(err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    onSuccess: (data) => {
      onUpdateSuccess?.(data);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation<void, ApiError, string | number>({
    mutationFn: async (id) => {
      await api.delete(`${baseUrl}/${id}`);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });

      const previousData = queryClient.getQueryData<TData[]>(queryKey);

      if (previousData) {
        queryClient.setQueryData<TData[]>(
          queryKey,
          previousData.filter((item) => item.id !== id)
        );
      }

      return { previousData };
    },
    onError: (err) => {
      queryClient.invalidateQueries({ queryKey });
      onError?.(err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    onSuccess: () => {
      onDeleteSuccess?.();
    },
  });

  // Helper functions
  const create = useCallback(
    (data: TCreate) => createMutation.mutateAsync(data),
    [createMutation]
  );

  const update = useCallback(
    (id: string | number, data: TUpdate) =>
      updateMutation.mutateAsync({ id, data }),
    [updateMutation]
  );

  const remove = useCallback(
    (id: string | number) => deleteMutation.mutateAsync(id),
    [deleteMutation]
  );

  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  return {
    // Data
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,

    // Mutations
    create,
    update,
    remove,
    refresh,

    // Mutation states
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Raw mutations for advanced use
    createMutation,
    updateMutation,
    deleteMutation,
    listQuery,
  };
}
