/**
 * @fileoverview Features Barrel Export
 * Central export for all feature modules
 * 
 * Note: Import specific features directly to avoid naming conflicts
 * Example: import { useDocuments } from '@/features/documents';
 */

// Re-export feature modules with namespaces to avoid conflicts
export * as auth from './auth';
export * as documents from './documents';
export * as uploads from './uploads';
export * as dashboard from './dashboard';
export * as tasks from './tasks';
export * as courriers from './courriers';
export * as employees from './employees';
export * as finances from './finances';
