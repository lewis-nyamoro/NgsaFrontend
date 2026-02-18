/**
 * @fileoverview Role Service
 * Service for role CRUD operations
 */

import { api, API_ENDPOINTS } from '@/core/api';
import type {
  Role,
  Permission,
  CreateRoleDTO,
  UpdateRoleDTO,
  ApiResponse,
} from '../types';

export const roleService = {
  /**
   * Get all roles
   */
  async getAll(): Promise<Role[]> {
    const response = await api.get<ApiResponse<Role[]>>(
      API_ENDPOINTS.administration.roles.list
    );
    return response.data.data;
  },

  /**
   * Get role by ID
   */
  async getById(id: string): Promise<Role> {
    const response = await api.get<ApiResponse<Role>>(
      API_ENDPOINTS.administration.roles.byId(id)
    );
    return response.data.data;
  },

  /**
   * Get all available permissions
   */
  async getPermissions(): Promise<Permission[]> {
    const response = await api.get<ApiResponse<Permission[]>>(
      API_ENDPOINTS.administration.roles.permissions
    );
    return response.data.data;
  },

  /**
   * Create new role
   */
  async create(data: CreateRoleDTO): Promise<Role> {
    const response = await api.post<ApiResponse<Role>>(
      API_ENDPOINTS.administration.roles.create,
      data
    );
    return response.data.data;
  },

  /**
   * Update role
   */
  async update(id: string, data: UpdateRoleDTO): Promise<Role> {
    const response = await api.put<ApiResponse<Role>>(
      API_ENDPOINTS.administration.roles.update(id),
      data
    );
    return response.data.data;
  },

  /**
   * Delete role
   */
  async delete(id: string): Promise<void> {
    await api.delete(API_ENDPOINTS.administration.roles.delete(id));
  },
};
