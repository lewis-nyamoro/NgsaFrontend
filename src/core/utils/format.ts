/**
 * @fileoverview Formatting Utilities
 * Helper functions for formatting data
 */

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fr';

// Configure dayjs
dayjs.extend(relativeTime);
dayjs.locale('fr');

// ============================================
// DATE FORMATTING
// ============================================

/**
 * Format date to display format
 */
export const formatDate = (
  date: string | Date | null | undefined,
  format: string = 'DD/MM/YYYY'
): string => {
  if (!date) return '-';
  return dayjs(date).format(format);
};

/**
 * Format date with time
 */
export const formatDateTime = (
  date: string | Date | null | undefined,
  format: string = 'DD/MM/YYYY HH:mm'
): string => {
  if (!date) return '-';
  return dayjs(date).format(format);
};

/**
 * Format date as relative time (e.g., "il y a 2 heures")
 */
export const formatRelativeTime = (date: string | Date | null | undefined): string => {
  if (!date) return '-';
  return dayjs(date).fromNow();
};

/**
 * Format date for API
 */
export const formatDateForApi = (date: Date | null | undefined): string | null => {
  if (!date) return null;
  return dayjs(date).format('YYYY-MM-DD');
};

/**
 * Check if date is today
 */
export const isToday = (date: string | Date): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

/**
 * Check if date is in the past
 */
export const isPast = (date: string | Date): boolean => {
  return dayjs(date).isBefore(dayjs(), 'day');
};

/**
 * Check if date is in the future
 */
export const isFuture = (date: string | Date): boolean => {
  return dayjs(date).isAfter(dayjs(), 'day');
};

// ============================================
// NUMBER FORMATTING
// ============================================

/**
 * Format number with locale
 */
export const formatNumber = (
  value: number | null | undefined,
  options?: Intl.NumberFormatOptions
): string => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('fr-FR', options).format(value);
};

/**
 * Format currency
 */
export const formatCurrency = (
  amount: number | null | undefined,
  currency: string = 'XOF'
): string => {
  if (amount === null || amount === undefined) return '-';
  
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format percentage
 */
export const formatPercent = (
  value: number | null | undefined,
  decimals: number = 0
): string => {
  if (value === null || value === undefined) return '-';
  return `${value.toFixed(decimals)}%`;
};

/**
 * Format compact number (e.g., 1.2K, 3.4M)
 */
export const formatCompactNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  
  return new Intl.NumberFormat('fr-FR', {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(value);
};

// ============================================
// FILE SIZE FORMATTING
// ============================================

/**
 * Format file size
 */
export const formatFileSize = (bytes: number | null | undefined): string => {
  if (bytes === null || bytes === undefined || bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${units[i]}`;
};

// ============================================
// STRING FORMATTING
// ============================================

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Capitalize each word
 */
export const capitalizeWords = (str: string): string => {
  if (!str) return '';
  return str.split(' ').map(capitalize).join(' ');
};

/**
 * Truncate string with ellipsis
 */
export const truncate = (str: string, maxLength: number): string => {
  if (!str || str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
};

/**
 * Generate initials from name
 */
export const getInitials = (name: string, maxLength: number = 2): string => {
  if (!name) return '';
  
  return name
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase())
    .slice(0, maxLength)
    .join('');
};

/**
 * Format phone number
 */
export const formatPhone = (phone: string | null | undefined): string => {
  if (!phone) return '-';
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as XX XX XX XX XX
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
  }
  
  // Format with country code
  if (cleaned.length > 10) {
    const countryCode = cleaned.slice(0, cleaned.length - 10);
    const number = cleaned.slice(-10);
    return `+${countryCode} ${number.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5')}`;
  }
  
  return phone;
};

/**
 * Slugify string
 */
export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

// ============================================
// PLURALIZATION
// ============================================

/**
 * Pluralize word based on count
 */
export const pluralize = (
  count: number,
  singular: string,
  plural?: string
): string => {
  const pluralForm = plural || `${singular}s`;
  return count === 1 ? singular : pluralForm;
};

/**
 * Format count with label
 */
export const formatCount = (
  count: number,
  singular: string,
  plural?: string
): string => {
  return `${formatNumber(count)} ${pluralize(count, singular, plural)}`;
};
