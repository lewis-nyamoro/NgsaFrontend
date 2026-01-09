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
  low: { bg: '#E6F5F0', text: '#099F69', label: 'Basse' },
  medium: { bg: '#EAF3FD', text: '#3385F0', label: 'Moyenne' },
  high: { bg: '#FEEFE1', text: '#F68D2A', label: 'Haute' },
  urgent: { bg: '#F9E2E6', text: '#D02241', label: 'Urgente' },
};

export const statusConfig: Record<TaskStatus, { color: string; label: string }> = {
  todo: { color: '#77878F', label: 'À faire' },
  in_progress: { color: '#3385F0', label: 'En cours' },
  review: { color: '#F68D2A', label: 'En revue' },
  done: { color: '#099F69', label: 'Terminé' },
};
