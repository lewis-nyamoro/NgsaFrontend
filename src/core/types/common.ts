/**
 * @fileoverview Common Types and Interfaces
 * Shared type definitions used across the application
 */

import { z } from 'zod';

// ============================================
// BASE SCHEMAS
// ============================================

/**
 * Base entity schema with ID
 */
export const BaseEntitySchema = z.object({
  id: z.union([z.string(), z.number()]),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type BaseEntity = z.infer<typeof BaseEntitySchema>;

/**
 * Pagination schema
 */
export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  total: z.number().int().nonnegative().optional(),
  totalPages: z.number().int().nonnegative().optional(),
});

export type Pagination = z.infer<typeof PaginationSchema>;

/**
 * Sort schema
 */
export const SortSchema = z.object({
  field: z.string(),
  direction: z.enum(['asc', 'desc']).default('asc'),
});

export type Sort = z.infer<typeof SortSchema>;

/**
 * Filter schema
 */
export const FilterSchema = z.object({
  field: z.string(),
  value: z.union([z.string(), z.number(), z.boolean()]),
  operator: z.enum(['eq', 'ne', 'gt', 'lt', 'gte', 'lte', 'contains', 'startsWith', 'endsWith']).default('eq'),
});

export type Filter = z.infer<typeof FilterSchema>;

// ============================================
// API RESPONSE SCHEMAS
// ============================================

/**
 * Generic API response schema
 */
export const createApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: dataSchema,
    success: z.boolean(),
    message: z.string().optional(),
    meta: z.object({
      page: z.number().optional(),
      limit: z.number().optional(),
      total: z.number().optional(),
      totalPages: z.number().optional(),
    }).optional(),
  });

/**
 * Paginated list response
 */
export const createPaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    data: z.array(itemSchema),
    success: z.boolean(),
    message: z.string().optional(),
    meta: PaginationSchema,
  });

// ============================================
// STATUS TYPES
// ============================================

export const CommonStatusSchema = z.enum(['active', 'inactive', 'pending', 'approved', 'rejected', 'archived']);
export type CommonStatus = z.infer<typeof CommonStatusSchema>;

export const PrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);
export type Priority = z.infer<typeof PrioritySchema>;

// ============================================
// USER & AUTH TYPES
// ============================================

export const UserRoleSchema = z.enum(['admin', 'manager', 'employee', 'guest']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: UserRoleSchema,
  avatar: z.string().url().optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  isActive: z.boolean().default(true),
  lastLogin: z.string().datetime().optional(),
  createdAt: z.string().datetime().optional(),
});

export type User = z.infer<typeof UserSchema>;

export const AuthTokensSchema = z.object({
  token: z.string(),
  refreshToken: z.string().optional(),
  expiresIn: z.number().optional(),
});

export type AuthTokens = z.infer<typeof AuthTokensSchema>;

export const AuthStateSchema = z.object({
  user: UserSchema.nullable(),
  token: z.string().nullable(),
  refreshToken: z.string().nullable(),
  isAuthenticated: z.boolean(),
  isLoading: z.boolean(),
});

export type AuthState = z.infer<typeof AuthStateSchema>;

// ============================================
// SELECT OPTIONS
// ============================================

export const SelectOptionSchema = z.object({
  value: z.union([z.string(), z.number()]),
  label: z.string(),
  disabled: z.boolean().optional(),
  icon: z.string().optional(),
  description: z.string().optional(),
});

export type SelectOption = z.infer<typeof SelectOptionSchema>;

// ============================================
// TABLE TYPES
// ============================================

export interface TableColumn<T> {
  id: keyof T | string;
  label: string;
  minWidth?: number;
  maxWidth?: number;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  format?: (value: unknown, row: T) => React.ReactNode;
  hidden?: boolean;
}

// ============================================
// FORM TYPES
// ============================================

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'multiselect' | 'date' | 'datetime' | 'textarea' | 'checkbox' | 'radio' | 'file';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  options?: SelectOption[];
  validation?: z.ZodTypeAny;
  helperText?: string;
  defaultValue?: unknown;
}

// ============================================
// NOTIFICATION TYPES
// ============================================

export const NotificationTypeSchema = z.enum(['info', 'success', 'warning', 'error']);
export type NotificationType = z.infer<typeof NotificationTypeSchema>;

export const NotificationSchema = z.object({
  id: z.string(),
  type: NotificationTypeSchema,
  title: z.string(),
  message: z.string(),
  read: z.boolean().default(false),
  createdAt: z.string().datetime(),
  link: z.string().optional(),
});

export type Notification = z.infer<typeof NotificationSchema>;

// ============================================
// UTILITY TYPES
// ============================================

/**
 * Make all properties optional except specified keys
 */
export type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>;

/**
 * Make specified properties required
 */
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Extract the type of array elements
 */
export type ArrayElement<T> = T extends readonly (infer U)[] ? U : never;

/**
 * Create a type with only the specified keys
 */
export type PickByType<T, Value> = {
  [P in keyof T as T[P] extends Value ? P : never]: T[P];
};

/**
 * Async function type
 */
export type AsyncFunction<T = void> = () => Promise<T>;

/**
 * Callback with data
 */
export type DataCallback<T> = (data: T) => void;

/**
 * Error callback
 */
export type ErrorCallback = (error: Error) => void;
