/**
 * @fileoverview User Service
 * Handles all user-related API calls
 */

import { api } from '@/core/api';
import { API_ENDPOINTS } from '@/core/api/endpoints';
import { User } from '../types';

// ============================================
// USER SERVICE
// ============================================

export const userService = {
  /**
   * Get all users
   * GET /NyamoroAI/api/users
   */
  async getUsers(): Promise<User[]> {
    const response = await api.get<User[]>(API_ENDPOINTS.users.list);
    return response.data;
  },

  /**
   * Get user by ID
   * GET /NyamoroAI/api/users/:id
   */
  async getUserById(id: number): Promise<User> {
    const response = await api.get<User>(API_ENDPOINTS.users.byId(id.toString()));
    return response.data;
  },
};

export default userService;
