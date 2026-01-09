import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboardService';
import { fakeDashboardData, fakeHealthScore, fakeStats, mockApiResponse } from '@/lib/fakeData';

// Mode développement avec fake data
const USE_FAKE_DATA = true;

export const useDashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      if (USE_FAKE_DATA) {
        return mockApiResponse(fakeDashboardData);
      }
      return dashboardService.getDashboardData();
    },
    refetchInterval: 60000, // Refetch every minute
  });

  return {
    dashboardData,
    isLoading,
    error,
  };
};

export const useHealthScore = () => {
  const { data: healthScore, isLoading, error } = useQuery({
    queryKey: ['health-score'],
    queryFn: async () => {
      if (USE_FAKE_DATA) {
        return mockApiResponse(fakeHealthScore);
      }
      return dashboardService.getHealthScore();
    },
    refetchInterval: 300000, // Refetch every 5 minutes
  });

  return {
    healthScore,
    isLoading,
    error,
  };
};

export const useDashboardStats = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      if (USE_FAKE_DATA) {
        return mockApiResponse(fakeStats);
      }
      return dashboardService.getStats();
    },
    refetchInterval: 60000,
  });

  return {
    stats,
    isLoading,
    error,
  };
};
