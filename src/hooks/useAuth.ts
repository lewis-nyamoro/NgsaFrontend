import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { loginStart, loginSuccess, loginFailure, logout as logoutAction } from '@/store/slices/authSlice';
import { clearTenant } from '@/store/slices/tenantSlice';
import { clearNotifications } from '@/store/slices/notificationsSlice';
import { authService, LoginCredentials, RegisterData } from '@/services/authService';
import { fakeUser, fakeAuthToken, fakeRefreshToken, simulateNetworkDelay } from '@/lib/fakeData';

// Mode développement avec fake data
const USE_FAKE_DATA = true;

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      if (USE_FAKE_DATA) {
        // Simuler un délai réseau
        await simulateNetworkDelay(800);
        // Retourner les fake data
        return {
          user: fakeUser,
          token: fakeAuthToken,
          refreshToken: fakeRefreshToken,
        };
      }
      return authService.login(credentials);
    },
    onMutate: () => {
      dispatch(loginStart());
    },
    onSuccess: (data) => {
      dispatch(loginSuccess({
        user: data.user,
        token: data.token,
        refreshToken: data.refreshToken,
      }));
      router.push('/dashboard');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Erreur de connexion';
      dispatch(loginFailure(message));
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) => authService.register(data),
    onSuccess: (data) => {
      dispatch(loginSuccess({
        user: data.user,
        token: data.token,
        refreshToken: data.refreshToken,
      }));
      router.push('/dashboard');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Erreur d\'inscription';
      dispatch(loginFailure(message));
    },
  });

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch(logoutAction());
      dispatch(clearTenant());
      dispatch(clearNotifications());
      queryClient.clear();
      router.push('/');
    }
  };

  return {
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    error: loginMutation.error || registerMutation.error,
  };
};
