/**
 * @fileoverview Department Service
 * Service for department CRUD operations
 */

import { api, API_ENDPOINTS } from '@/core/api';
import type {
  Department,
  CreateDepartmentDTO,
  UpdateDepartmentDTO,
  DepartmentCountResponse,
  ApiResponse,
} from '../types';

export const departmentService = {
  /**
   * Get all departments
   */
  async getAll(): Promise<Department[]> {
    const response = await api.get<ApiResponse<Department[]>>(
      API_ENDPOINTS.administration.departments.list
    );
    console.log("get all departement result ", response.data.data)
    return response.data.data;

  },

  /**
   * Get department by ID
   */
  async getById(id: string): Promise<Department> {
    const response = await api.get<ApiResponse<Department>>(
      API_ENDPOINTS.administration.departments.byId(id)
    );
    return response.data.data;
  },

  /**
   * Get default department
   */
  async getDefault(): Promise<Department> {
    const response = await api.get<ApiResponse<Department>>(
      API_ENDPOINTS.administration.departments.default
    );
    return response.data.data;
  },

  /**
   * Create new department
   */
  async create(data: CreateDepartmentDTO): Promise<Department> {
    const response = await api.post<ApiResponse<Department>>(
      API_ENDPOINTS.administration.departments.create,
      data
    );
    return response.data.data;
  },

  /**
   * Update department
   */
  async update(id: string, data: UpdateDepartmentDTO): Promise<Department> {
    const response = await api.put<ApiResponse<Department>>(
      API_ENDPOINTS.administration.departments.update(id),
      data
    );
    return response.data.data;
  },

  /**
   * Delete department
   */
  async delete(id: string): Promise<void> {
    await api.delete(API_ENDPOINTS.administration.departments.delete(id));
  },

  /**
   * Get department count
   */
  async getCount(): Promise<number> {
    const response = await api.get<ApiResponse<DepartmentCountResponse>>(
      API_ENDPOINTS.administration.departments.count
    );
    return response.data.data.count;
  },
};
