/**
 * @fileoverview API Response Types
 * Types centralisés pour les réponses API et la pagination
 */

import { AuthUser } from './entities';

// ============================================
// PAGINATION
// ============================================

export interface PaginationParams {
  page: number;
  limit: number;
  total: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PaginationResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  totalSize: number | null;
}

// ============================================
// API RESPONSES
// ============================================

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  pagination?: PaginationParams;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error?: string;
  code?: string;
  details?: any;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  success: boolean;
  message?: string;
}

// ============================================
// QUERY PARAMETERS
// ============================================

export interface BaseQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
}

export interface FilterOption {
  field: string;
  value: string | number | boolean;
  operator?: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'startsWith' | 'endsWith';
}

export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

// ============================================
// AUTH RESPONSES
// ============================================

export interface LoginResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  user: {
    id: number;
    login: string;
    email: string;
    nom: string;
    telephone: string;
    status: string;
    role?: string;
    permissions?: string[];
  };
  message?: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// ============================================
// CRUD RESPONSES
// ============================================

export interface CreateResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface UpdateResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

export interface BulkResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  processed: number;
  failed: number;
  errors?: string[];
}
