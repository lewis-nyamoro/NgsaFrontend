/**
 * @fileoverview Administration Types
 * Types for departments, roles, and users management
 */

// ============================================
// DEPARTMENT TYPES
// ============================================
export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  companyId: string;
  companyName?: string;
  tenantId: string;
  tenantName?: string;
  managerId?: string;
  managerName?: string;
  colorCode: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentDTO {
  name: string;
  code: string;
  description?: string;
  managerId?: string;
  colorCode?: string;
  isDefault?: boolean;
  companyId?: string;
}

export interface UpdateDepartmentDTO {
  name?: string;
  code?: string;
  description?: string;
  managerId?: string;
  colorCode?: string;
  isDefault?: boolean;
}

export interface DepartmentCountResponse {
  count: number;
}

// ============================================
// ROLE TYPES
// ============================================
export interface Permission {
  id: string;
  name: string;
  code: string;
  description?: string;
  module: string;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description?: string;
  permissions: Permission[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoleDTO {
  name: string;
  code: string;
  description?: string;
  permissionIds: string[];
}

export interface UpdateRoleDTO {
  name?: string;
  code?: string;
  description?: string;
  permissionIds?: string[];
}

// ============================================
// USER TYPES (Administration)
// ============================================
export interface AdminUser {
  id: string;
  login: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phone?: string;
  role: string;
  roleId: string;
  departmentId?: string;
  departmentName?: string;
  companyId: string;
  companyName?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDTO {
  login: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  password: string;
  roleId: string;
  departmentId?: string;
}

export interface UpdateUserDTO {
  login?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  roleId?: string;
  departmentId?: string;
}

// ============================================
// API RESPONSE TYPES
// ============================================
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}
