/**
 * @fileoverview User Service (Administration)
 * Service for user management operations
 */

import { api, API_ENDPOINTS } from '@/core/api';
import type {
  AdminUser,
  CreateUserDTO,
  UpdateUserDTO,
  ApiResponse,
} from '../types';

export const userService = {
  /**
   * Get all users
   */
  async getAll(): Promise<AdminUser[]> {
    const response = await api.get<ApiResponse<AdminUser[]>>(
      API_ENDPOINTS.administration.users.list
    );
    return response.data.data;
  },

  /**
   * Get user by ID
   */
  async getById(id: string): Promise<AdminUser> {
    const response = await api.get<ApiResponse<AdminUser>>(
      API_ENDPOINTS.administration.users.byId(id)
    );
    return response.data.data;
  },

  /**
   * Create new user
   */
  async create(data: CreateUserDTO): Promise<AdminUser> {
    const response = await api.post<ApiResponse<AdminUser>>(
      API_ENDPOINTS.administration.users.create,
      data
    );
    return response.data.data;
  },

  /**
   * Update user
   */
  async update(id: string, data: UpdateUserDTO): Promise<AdminUser> {
    const response = await api.put<ApiResponse<AdminUser>>(
      API_ENDPOINTS.administration.users.update(id),
      data
    );
    return response.data.data;
  },

  /**
   * Delete user
   */
  async delete(id: string): Promise<void> {
    await api.delete(API_ENDPOINTS.administration.users.delete(id));
  },

  /**
   * Activate user
   */
  async activate(id: string): Promise<AdminUser> {
    const response = await api.post<ApiResponse<AdminUser>>(
      API_ENDPOINTS.administration.users.activate(id)
    );
    return response.data.data;
  },

  /**
   * Deactivate user
   */
  async deactivate(id: string): Promise<AdminUser> {
    const response = await api.post<ApiResponse<AdminUser>>(
      API_ENDPOINTS.administration.users.deactivate(id)
    );
    return response.data.data;
  },

  /**
   * Reset user password
   */
  async resetPassword(id: string): Promise<void> {
    await api.post(API_ENDPOINTS.administration.users.resetPassword(id));
  },
};
