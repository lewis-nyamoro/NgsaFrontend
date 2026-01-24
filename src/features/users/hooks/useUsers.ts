/**
 * @fileoverview Users Hook
 * Hook for managing users with React Query
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { userService } from '../services/userService';
import { QUERY_KEYS } from '@/core/constants';

// ============================================
// HOOK
// ============================================

export function useUsers() {
  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [QUERY_KEYS.users],
    queryFn: () => userService.getUsers(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    users,
    isLoading,
    isError,
    error,
    refetch,
  };
}

export function useUser(id: number) {
  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [QUERY_KEYS.users, id],
    queryFn: () => userService.getUserById(id),
    enabled: !!id,
  });

  return {
    user,
    isLoading,
    isError,
    error,
  };
}
