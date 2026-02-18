/**
 * @fileoverview Authentication Types
 */

import { z } from 'zod';

// ============================================
// LOGIN
// ============================================

export const LoginRequestSchema = z.object({
  login: z.string().min(1, 'Identifiant requis'),
  password: z.string().min(1, 'Mot de passe requis'),
  rememberMe: z.boolean().optional(),
});



export type LoginRequest = z.infer<typeof LoginRequestSchema>;

// Réponse API Login - Adaptée à ton backend
export interface ApiUser {
  idUser: number;
  nom: string;
  login: string;
  email: string;
  telephone?: string;
  roleName: string;
  companyName: string;
  companyId: string;
  departmentId: string;
  departmentName: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  message: string;
  user: ApiUser;
}

//=============================================
// LOGOUT
//=============================================

export const logoutRequestSchema = z.object({
  bearer: z.string().min(1, 'token requis pour la déconnexion')
})

export type LogoutRequest = z.infer<typeof logoutRequestSchema>


// ============================================
// REGISTER
// ============================================

export const RegisterRequestSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  phone: z.string().optional(),
  companyName: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

// ============================================
// PASSWORD RESET
// ============================================

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email('Email invalide'),
});

export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;

export const ResetPasswordRequestSchema = z.object({
  token: z.string(),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;

// ============================================
// AUTH STATE
// ============================================

// AuthUser normalisé pour l'application (mappé depuis ApiUser)
export interface AuthUser {
  id: number;
  login: string;
  nom: string;
  email: string;
  telephone?: string;
  role: string;
  companyName: string;
  companyId: string;
  departmentId: string;
  departmentName: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
