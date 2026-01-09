/**
 * @fileoverview Employee Feature Types
 */

import { z } from 'zod';

// ============================================
// SCHEMAS
// ============================================

export const EmployeeStatusSchema = z.enum(['actif', 'conge', 'mission', 'inactif', 'suspendu']);

export const EmployeeSchema = z.object({
  id: z.union([z.string(), z.number()]),
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  position: z.string().min(1, 'Le poste est requis'),
  department: z.string().min(1, 'Le département est requis'),
  hireDate: z.string(),
  status: EmployeeStatusSchema.default('actif'),
  avatar: z.string().optional(),
  salary: z.number().positive().optional(),
});

export const EmployeeCreateSchema = EmployeeSchema.omit({ id: true });
export const EmployeeUpdateSchema = EmployeeCreateSchema.partial();

// ============================================
// TYPES
// ============================================

export type EmployeeStatus = z.infer<typeof EmployeeStatusSchema>;
export type Employee = z.infer<typeof EmployeeSchema>;
export type EmployeeCreate = z.infer<typeof EmployeeCreateSchema>;
export type EmployeeUpdate = z.infer<typeof EmployeeUpdateSchema>;

// ============================================
// CONSTANTS
// ============================================

export const EMPLOYEE_STATUS_OPTIONS = [
  { value: 'actif', label: 'Actif', color: '#099F69' },
  { value: 'conge', label: 'En congé', color: '#F68D2A' },
  { value: 'mission', label: 'En mission', color: '#3385F0' },
  { value: 'inactif', label: 'Inactif', color: '#6B7280' },
  { value: 'suspendu', label: 'Suspendu', color: '#D02241' },
] as const;

export const DEPARTMENT_OPTIONS = [
  { value: 'direction', label: 'Direction' },
  { value: 'rh', label: 'Ressources Humaines' },
  { value: 'finance', label: 'Finance' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'technique', label: 'Technique' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'logistique', label: 'Logistique' },
] as const;

// ============================================
// HELPERS
// ============================================

export const getStatusConfig = (status: EmployeeStatus) => {
  return EMPLOYEE_STATUS_OPTIONS.find(opt => opt.value === status) || EMPLOYEE_STATUS_OPTIONS[0];
};

export const getFullName = (employee: Pick<Employee, 'firstName' | 'lastName'>) => {
  return `${employee.firstName} ${employee.lastName}`;
};

export const getInitials = (employee: Pick<Employee, 'firstName' | 'lastName'>) => {
  return `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`.toUpperCase();
};
