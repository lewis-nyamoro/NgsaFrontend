/**
 * @fileoverview Authentication Hook
 * Main hook for authentication operations
 */

'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCredentials, logout as logoutAction, setLoading } from '@/store/slices/authSlice';
import { authService } from '../services/authService';
import { LoginRequest, RegisterRequest, AuthUser } from '../types';
import { ROUTES, QUERY_KEYS } from '@/core/constants';

// ============================================
// HOOK
// ============================================

export function useAuth() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  // Redux state
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  // Local error state
  const [error, setError] = useState<string | null>(null);

  // Clear error
  const clearError = useCallback(() => setError(null), []);

  // ============================================
  // LOGIN
  // ============================================

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data) => {
      // Vérifier si le login a réussi
      if (!data.success) {
        setError(data.message || 'Échec de la connexion');
        return;
      }

      // Mapper ApiUser vers le format Redux
      const mappedUser = {
        id: data.user.idUser,
        login: data.user.login,
        nom: data.user.nom,
        email: data.user.email,
        telephone: data.user.telephone,
        role: data.user.roleName,
        companyName: data.user.companyName,
        companyId: data.user.companyId,
      };

      dispatch(
        setCredentials({
          user: mappedUser,
          token: data.token,
          refreshToken: null,
        })
      );
      
      // Invalidate user-related queries
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.user });
      
      // Redirect to dashboard
      router.push(ROUTES.dashboard);
    },
    onError: (err: Error) => {
      setError(err.message || 'Identifiants incorrects');
    },
  });

  const login = useCallback(
    async (credentials: LoginRequest) => {
      clearError();
      return loginMutation.mutateAsync(credentials);
    },
    [loginMutation, clearError]
  );

  // ============================================
  // REGISTER
  // ============================================

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: (data) => {
      // Vérifier si l'inscription a réussi
      if (!data.success) {
        setError(data.message || 'Échec de l\'inscription');
        return;
      }

      // Mapper ApiUser vers le format Redux
      const mappedUser = {
        id: data.user.idUser,
        login: data.user.login,
        nom: data.user.nom,
        email: data.user.email,
        telephone: data.user.telephone,
        role: data.user.roleName,
        companyName: data.user.companyName,
        companyId: data.user.companyId,
      };

      dispatch(
        setCredentials({
          user: mappedUser,
          token: data.token,
          refreshToken: null,
        })
      );
      router.push(ROUTES.dashboard);
    },
    onError: (err: Error) => {
      setError(err.message || 'Erreur lors de l\'inscription');
    },
  });

  const register = useCallback(
    async (data: RegisterRequest) => {
      clearError();
      return registerMutation.mutateAsync(data);
    },
    [registerMutation, clearError]
  );

  // ============================================
  // LOGOUT
  // ============================================

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      dispatch(logoutAction());
      queryClient.clear();
      router.push(ROUTES.login);
    },
  });

  const logout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  // ============================================
  // GET CURRENT USER
  // ============================================

  const { refetch: refetchUser } = useQuery({
    queryKey: QUERY_KEYS.user,
    queryFn: () => authService.getCurrentUser(),
    enabled: isAuthenticated && !user,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // ============================================
  // HYDRATE AUTH STATE
  // ============================================

  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;

    const token = authService.getToken();
    const storedUser = authService.getStoredUser();

    if (token && storedUser && !isAuthenticated) {
      dispatch(
        setCredentials({
          user: storedUser,
          token,
          refreshToken: null,
        })
      );
    }

    dispatch(setLoading(false));
  }, [dispatch, isAuthenticated]);

  // ============================================
  // RETURN
  // ============================================

  return {
    // State
    user,
    isAuthenticated,
    isLoading: isLoading || loginMutation.isPending || registerMutation.isPending,
    error,

    // Actions
    login,
    register,
    logout,
    clearError,
    refetchUser,

    // Mutation states
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
}
