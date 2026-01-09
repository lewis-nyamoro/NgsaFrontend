/**
 * @fileoverview Validation Utilities
 * Helper functions for data validation
 */

// ============================================
// STRING VALIDATION
// ============================================

/**
 * Check if string is empty or whitespace only
 */
export const isEmpty = (value: string | null | undefined): boolean => {
  return !value || value.trim().length === 0;
};

/**
 * Check if string is a valid email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Check if string is a valid phone number
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s+()-]{8,20}$/;
  return phoneRegex.test(phone);
};

/**
 * Check if string is a valid URL
 */
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Check if string is a valid UUID
 */
export const isValidUuid = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

// ============================================
// NUMBER VALIDATION
// ============================================

/**
 * Check if value is a valid number
 */
export const isValidNumber = (value: unknown): value is number => {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
};

/**
 * Check if number is within range
 */
export const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

/**
 * Check if number is positive
 */
export const isPositive = (value: number): boolean => {
  return value > 0;
};

/**
 * Check if number is non-negative
 */
export const isNonNegative = (value: number): boolean => {
  return value >= 0;
};

// ============================================
// DATE VALIDATION
// ============================================

/**
 * Check if string is a valid date
 */
export const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

/**
 * Check if date is in the future
 */
export const isFutureDate = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d > new Date();
};

/**
 * Check if date is in the past
 */
export const isPastDate = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d < new Date();
};

// ============================================
// FILE VALIDATION
// ============================================

/**
 * Check if file type is allowed
 */
export const isAllowedFileType = (
  file: File,
  allowedTypes: string[]
): boolean => {
  return allowedTypes.includes(file.type);
};

/**
 * Check if file size is within limit
 */
export const isFileSizeValid = (file: File, maxSizeBytes: number): boolean => {
  return file.size <= maxSizeBytes;
};

/**
 * Validate file
 */
export const validateFile = (
  file: File,
  options: {
    maxSize?: number;
    allowedTypes?: string[];
  }
): { valid: boolean; error?: string } => {
  const { maxSize, allowedTypes } = options;

  if (maxSize && file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Le fichier dépasse la taille maximale de ${maxSizeMB} MB`,
    };
  }

  if (allowedTypes && !allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Type de fichier non autorisé',
    };
  }

  return { valid: true };
};

// ============================================
// PASSWORD VALIDATION
// ============================================

export interface PasswordStrength {
  score: number; // 0-4
  label: 'Très faible' | 'Faible' | 'Moyen' | 'Fort' | 'Très fort';
  suggestions: string[];
}

/**
 * Check password strength
 */
export const checkPasswordStrength = (password: string): PasswordStrength => {
  const suggestions: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score++;
  } else {
    suggestions.push('Au moins 8 caractères');
  }

  if (/[a-z]/.test(password)) {
    score++;
  } else {
    suggestions.push('Au moins une lettre minuscule');
  }

  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    suggestions.push('Au moins une lettre majuscule');
  }

  if (/\d/.test(password)) {
    score++;
  } else {
    suggestions.push('Au moins un chiffre');
  }

  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score++;
  } else {
    suggestions.push('Au moins un caractère spécial');
  }

  const labels: PasswordStrength['label'][] = [
    'Très faible',
    'Faible',
    'Moyen',
    'Fort',
    'Très fort',
  ];

  return {
    score: Math.min(score, 4),
    label: labels[Math.min(score, 4)],
    suggestions,
  };
};

// ============================================
// OBJECT VALIDATION
// ============================================

/**
 * Check if object has required fields
 */
export const hasRequiredFields = <T extends object>(
  obj: T,
  requiredFields: (keyof T)[]
): boolean => {
  return requiredFields.every((field) => {
    const value = obj[field];
    return value !== undefined && value !== null && value !== '';
  });
};

/**
 * Get missing required fields
 */
export const getMissingFields = <T extends object>(
  obj: T,
  requiredFields: (keyof T)[]
): (keyof T)[] => {
  return requiredFields.filter((field) => {
    const value = obj[field];
    return value === undefined || value === null || value === '';
  });
};

// ============================================
// ARRAY VALIDATION
// ============================================

/**
 * Check if array is not empty
 */
export const isNonEmptyArray = <T>(arr: T[] | null | undefined): arr is T[] => {
  return Array.isArray(arr) && arr.length > 0;
};

/**
 * Check if all items in array pass validation
 */
export const allItemsValid = <T>(
  arr: T[],
  validator: (item: T) => boolean
): boolean => {
  return arr.every(validator);
};
