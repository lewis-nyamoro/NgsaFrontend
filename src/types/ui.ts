/**
 * @fileoverview UI and Form Types
 * Types centralisés pour les formulaires et composants UI
 */

import { SortOption, FilterOption, PaginationMeta } from './api';

// ============================================
// FORM TYPES
// ============================================

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'checkbox' | 'radio' | 'textarea' | 'date' | 'file';
  required?: boolean;
  placeholder?: string;
  options?: { value: string | number; label: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: RegExp;
    custom?: (value: any) => string | undefined;
  };
}

export interface FormState {
  values: Record<string, any>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  isSubmitting: boolean;
  isValid: boolean;
}

// ============================================
// MODAL TYPES
// ============================================

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'small' | 'medium' | 'large' | 'fullscreen';
  maxWidth?: string | number;
}

export interface ConfirmDialogProps extends ModalProps {
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  variant?: 'default' | 'danger' | 'warning';
}

// ============================================
// TABLE TYPES
// ============================================

export interface Column<T> {
  id: string;
  label: string;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  render?: (row: T, index: number) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
}

export interface TableState<T> {
  data: T[];
  selectedRows: T[];
  sort: SortOption;
  filters: FilterOption[];
  pagination: PaginationMeta;
  loading: boolean;
}

// ============================================
// CARD TYPES
// ============================================

export interface CardProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  elevation?: number;
}

export interface StatCardProps extends CardProps {
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
    period: string;
  };
  icon?: React.ReactNode;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
}

// ============================================
// STATUS TYPES
// ============================================

export interface StatusBadge {
  status: string;
  label: string;
  color: 'success' | 'warning' | 'error' | 'info' | 'default';
  variant?: 'filled' | 'outlined';
}

export type CommonStatus = 'actif' | 'inactif' | 'pending' | 'approved' | 'rejected';

// ============================================
// NOTIFICATION TYPES
// ============================================

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: number;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
}

// ============================================
// UPLOAD TYPES
// ============================================

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
}

export interface FileUpload {
  file: File;
  progress: UploadProgress;
  preview?: string;
  error?: string;
}

// ============================================
// SEARCH TYPES
// ============================================

export interface SearchOption {
  value: string;
  label: string;
  description?: string;
  category?: string;
}

export interface SearchState {
  query: string;
  results: SearchOption[];
  loading: boolean;
  selectedIndex: number;
}

// ============================================
// VIEW MODES
// ============================================

export type ViewMode = 'list' | 'grid' | 'table' | 'kanban';

export interface ViewModeConfig {
  allowedModes: ViewMode[];
  defaultMode: ViewMode;
  storageKey?: string;
}
