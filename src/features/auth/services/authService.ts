/**
 * @fileoverview Authentication Service
 * Handles all authentication-related API calls
 */

import { api } from '@/core/api';
import { API_ENDPOINTS } from '@/core/api/endpoints';
import { STORAGE_KEYS } from '@/core/constants';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  AuthUser,
} from '../types';

// ============================================
// STORAGE HELPERS
// ============================================

const storage = {
  get: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(key);
  },
  set: (key: string, value: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, value);
  },
  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },
  getJSON: <T>(key: string): T | null => {
    const value = storage.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  },
  setJSON: (key: string, value: unknown): void => {
    storage.set(key, JSON.stringify(value));
  },
};

// ============================================
// AUTH SERVICE
// ============================================

export const authService = {
  /**
   * Login user
   */
  async login(credentials: LoginRequest): Promise<{ token: string; user: AuthUser }> {
    const response = await api.post<LoginResponse>(
      API_ENDPOINTS.auth.login,
      credentials
    );

    const data = response.data;

    const user: AuthUser = {
      id: data.user.idUser,
      login: data.user.login,
      nom: data.user.nom,
      email: data.user.email,
      telephone: data.user.telephone,
      role: data.user.roleName,
      companyName: data.user.companyName,
      companyId: data.user.companyId,
      departmentId: data.user.departmentId,
      departmentName: data.user.departmentName,
    };

    storage.set(STORAGE_KEYS.AUTH_TOKEN, data.token);
    storage.setJSON(STORAGE_KEYS.USER, user);

    return { token: data.token, user };
  },

  /**
   * Register new user
   */
  async register(data: RegisterRequest): Promise<{ token: string; user: AuthUser }> {
    const response = await api.post<LoginResponse>(
      API_ENDPOINTS.auth.register,
      data
    );

    const result = response.data;

    const user: AuthUser = {
      id: result.user.idUser,
      login: result.user.login,
      nom: result.user.nom,
      email: result.user.email,
      telephone: result.user.telephone,
      role: result.user.roleName,
      companyName: result.user.companyName,
      companyId: result.user.companyId,
      departmentId: result.user.departmentId,
      departmentName: result.user.departmentName,
    };

    storage.set(STORAGE_KEYS.AUTH_TOKEN, result.token);
    storage.setJSON(STORAGE_KEYS.USER, user);

    return { token: result.token, user };
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Call logout endpoint (optional, depends on backend)
      await api.post(API_ENDPOINTS.auth.logout);
    } catch {
      // Ignore errors, we'll clear local data anyway
    } finally {
      // Clear all auth data
      storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
      storage.remove(STORAGE_KEYS.USER);
    }
  },

  /**
   * Request password reset
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<void> {
    await api.post(API_ENDPOINTS.auth.forgotPassword, data);
  },

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordRequest): Promise<void> {
    await api.post(API_ENDPOINTS.auth.resetPassword, data);
  },

  /**
   * Get current user from API
   */
  async getCurrentUser(): Promise<AuthUser> {
    const response = await api.get<AuthUser>(API_ENDPOINTS.auth.me);
    return response.data;
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<string> {
    const refreshToken = storage.get(STORAGE_KEYS.REFRESH_TOKEN);
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await api.post<{ token: string; refreshToken?: string }>(
      API_ENDPOINTS.auth.refresh,
      { refreshToken }
    );

    const { token, refreshToken: newRefreshToken } = response.data;

    storage.set(STORAGE_KEYS.AUTH_TOKEN, token);
    if (newRefreshToken) {
      storage.set(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
    }

    return token;
  },

  /**
   * Check if user is authenticated (client-side only)
   */
  isAuthenticated(): boolean {
    return !!storage.get(STORAGE_KEYS.AUTH_TOKEN);
  },

  /**
   * Get stored user (client-side only)
   */
  getStoredUser(): AuthUser | null {
    return storage.getJSON<AuthUser>(STORAGE_KEYS.USER);
  },

  /**
   * Get stored token (client-side only)
   */
  getToken(): string | null {
    return storage.get(STORAGE_KEYS.AUTH_TOKEN);
  },
};

export default authService;
