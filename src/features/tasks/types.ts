/**
 * @fileoverview Tasks Types
 */

import { z } from 'zod';

// ============================================
// TASK TYPES
// ============================================

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface TaskAssignee {
  id?: string;
  name: string;
  avatar?: string;
  email?: string;
}

export interface Task {
  id: string | number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee?: TaskAssignee;
  dueDate?: string;
  progress?: number;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

// ============================================
// API RESPONSE
// ============================================

export interface TasksResponse {
  success: boolean;
  data: Task[];
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

// ============================================
// SCHEMAS
// ============================================

export const CreateTaskSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'review', 'done']).default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  assigneeId: z.string().optional(),
  dueDate: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type CreateTaskRequest = z.infer<typeof CreateTaskSchema>;

// ============================================
// HELPERS
// ============================================

export const priorityConfig: Record<TaskPriority, { bg: string; text: string; label: string }> = {
  low: { bg: '#ECFDF5', text: '#10B981', label: 'Basse' },
  medium: { bg: '#FBF0EE', text: '#8B3A2F', label: 'Moyenne' },
  high: { bg: '#FFF8EB', text: '#B45309', label: 'Haute' },
  urgent: { bg: '#FEF2F2', text: '#EF4444', label: 'Urgente' },
};

export const statusConfig: Record<TaskStatus, { color: string; label: string }> = {
  todo: { color: '#6C7A86', label: 'À faire' },
  in_progress: { color: '#8B3A2F', label: 'En cours' },
  review: { color: '#B45309', label: 'En revue' },
  done: { color: '#10B981', label: 'Terminé' },
};
