import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksService } from '@/services/tasksService';
import type { TaskData } from '@/services/tasksService';
import { fakeTasks, mockApiResponse } from '@/lib/fakeData';

// Mode développement avec fake data
const USE_FAKE_DATA = true;

export const useTasks = (params?: { status?: string; assignedTo?: string; projectId?: string }) => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['tasks', params],
    queryFn: () => USE_FAKE_DATA ? mockApiResponse(fakeTasks) : tasksService.getList(params),
  });

  const createMutation = useMutation({
    mutationFn: (data: TaskData) => tasksService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TaskData> }) =>
      tasksService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tasksService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const reassignMutation = useMutation({
    mutationFn: ({ id, newAssignee }: { id: string; newAssignee: string }) =>
      tasksService.reassign(id, newAssignee),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  return {
    tasks: data?.data || [],
    total: data?.total || 0,
    isLoading,
    error,
    createTask: createMutation.mutate,
    updateTask: updateMutation.mutate,
    deleteTask: deleteMutation.mutate,
    reassignTask: reassignMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

export const useTask = (id: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksService.getById(id),
    enabled: !!id,
  });

  return {
    task: data,
    isLoading,
    error,
  };
};

export const useDailySummary = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['daily-summary'],
    queryFn: () => tasksService.getDailySummary(),
    refetchInterval: 60000, // Rafraîchir toutes les minutes
  });

  return {
    summary: data,
    isLoading,
    error,
  };
};
