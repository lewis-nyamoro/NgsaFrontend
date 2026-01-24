/**
 * @fileoverview Users Types
 * Type definitions for users feature
 */

// ============================================
// USER TYPES
// ============================================

export interface User {
  id: number;
  nom: string;
  login: string;
  email: string;
  telephone: string;
  actif: boolean;
  status: string;
  birthDate: number | null;
  roleId: string | null;
  roleName: string | null;
  departmentId: string | null;
  departmentName: string | null;
  companyId: string;
  companyName: string;
}

// ============================================
// API RESPONSES
// ============================================

export interface UsersResponse {
  success: boolean;
  users: User[];
  count: number;
}

// ============================================
// HELPERS
// ============================================

export const formatUserForDisplay = (user: User) => ({
  id: user.id.toString(),
  email: user.email,
  name: user.nom,
  avatar: undefined,
});
