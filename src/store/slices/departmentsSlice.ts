/**
 * @fileoverview Department Slice
 * Store Redux pour les départements avec cache et synchronisation en arrière-plan
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { departmentService } from '@/features/administration/services/departmentService';
import { Department } from '@/features/administration/types';
import type { RootState } from '../index';

// ============================================
// TYPES
// ============================================

interface DepartmentsState {
  departments: Department[];
  departmentById: Record<string, Department>;
  defaultDepartment: Department | null;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  lastFetch: number | null;
  cacheValidityMs: number; // 5 minutes par défaut
}

const initialState: DepartmentsState = {
  departments: [],
  departmentById: {},
  defaultDepartment: null,
  isLoading: false,
  isSyncing: false,
  error: null,
  lastFetch: null,
  cacheValidityMs: 5 * 60 * 1000, // 5 minutes
};

// ============================================
// ASYNC THUNKS
// ============================================

/**
 * Fetch all departments
 */
export const fetchDepartments = createAsyncThunk(
  'departments/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const departments = await departmentService.getAll();
      return departments;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des départements');
    }
  }
);

/**
 * Fetch department by ID
 */
export const fetchDepartmentById = createAsyncThunk(
  'departments/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const department = await departmentService.getById(id);
      return department;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement du département');
    }
  }
);

/**
 * Fetch default department
 */
export const fetchDefaultDepartment = createAsyncThunk(
  'departments/fetchDefault',
  async (_, { rejectWithValue }) => {
    try {
      const department = await departmentService.getDefault();
      return department;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement du département par défaut');
    }
  }
);

/**
 * Sync departments in background (silent refresh)
 */
export const syncDepartments = createAsyncThunk(
  'departments/sync',
  async (_, { rejectWithValue }) => {
    try {
      const departments = await departmentService.getAll();
      return departments;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la synchronisation');
    }
  }
);

// ============================================
// SLICE
// ============================================

const departmentsSlice = createSlice({
  name: 'departments',
  initialState,
  reducers: {
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
    
    // Add or update department in cache
    upsertDepartment: (state, action: PayloadAction<Department>) => {
      const dept = action.payload;
      state.departmentById[dept.id] = dept;
      
      const index = state.departments.findIndex(d => d.id === dept.id);
      if (index >= 0) {
        state.departments[index] = dept;
      } else {
        state.departments.push(dept);
      }
      
      // Update default if needed
      if (dept.isDefault) {
        state.defaultDepartment = dept;
      }
    },
    
    // Remove department from cache
    removeDepartment: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.departmentById[id];
      state.departments = state.departments.filter(d => d.id !== id);
      
      if (state.defaultDepartment?.id === id) {
        state.defaultDepartment = null;
      }
    },
    
    // Clear all departments
    clearDepartments: (state) => {
      state.departments = [];
      state.departmentById = {};
      state.defaultDepartment = null;
      state.lastFetch = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all departments
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.departments = action.payload;
        state.lastFetch = Date.now();
        
        // Build cache by ID
        state.departmentById = {};
        action.payload.forEach(dept => {
          state.departmentById[dept.id] = dept;
          if (dept.isDefault) {
            state.defaultDepartment = dept;
          }
        });
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Fetch department by ID
    builder
      .addCase(fetchDepartmentById.fulfilled, (state, action) => {
        const dept = action.payload;
        state.departmentById[dept.id] = dept;
        
        const index = state.departments.findIndex(d => d.id === dept.id);
        if (index >= 0) {
          state.departments[index] = dept;
        } else {
          state.departments.push(dept);
        }
        
        if (dept.isDefault) {
          state.defaultDepartment = dept;
        }
      });
    
    // Fetch default department
    builder
      .addCase(fetchDefaultDepartment.fulfilled, (state, action) => {
        state.defaultDepartment = action.payload;
        const dept = action.payload;
        state.departmentById[dept.id] = dept;
        
        const index = state.departments.findIndex(d => d.id === dept.id);
        if (index >= 0) {
          state.departments[index] = dept;
        } else {
          state.departments.push(dept);
        }
      });
    
    // Sync departments (background)
    builder
      .addCase(syncDepartments.pending, (state) => {
        state.isSyncing = true;
      })
      .addCase(syncDepartments.fulfilled, (state, action) => {
        state.isSyncing = false;
        state.departments = action.payload;
        state.lastFetch = Date.now();
        
        // Rebuild cache
        state.departmentById = {};
        action.payload.forEach(dept => {
          state.departmentById[dept.id] = dept;
          if (dept.isDefault) {
            state.defaultDepartment = dept;
          }
        });
      })
      .addCase(syncDepartments.rejected, (state) => {
        state.isSyncing = false;
      });
  },
});

// ============================================
// ACTIONS
// ============================================

export const {
  clearError,
  upsertDepartment,
  removeDepartment,
  clearDepartments,
} = departmentsSlice.actions;

// ============================================
// SELECTORS
// ============================================

export const selectDepartments = (state: RootState) => state.departments.departments;
export const selectDepartmentById = (state: RootState, id: string) => state.departments.departmentById[id];
export const selectDefaultDepartment = (state: RootState) => state.departments.defaultDepartment;
export const selectDepartmentsLoading = (state: RootState) => state.departments.isLoading;
export const selectDepartmentsSyncing = (state: RootState) => state.departments.isSyncing;
export const selectDepartmentsError = (state: RootState) => state.departments.error;
export const selectDepartmentsLastFetch = (state: RootState) => state.departments.lastFetch;

/**
 * Check if departments cache is valid
 */
export const selectIsDepartmentsCacheValid = (state: RootState) => {
  const { lastFetch, cacheValidityMs } = state.departments;
  if (!lastFetch) return false;
  return Date.now() - lastFetch < cacheValidityMs;
};

/**
 * Get departments as options for select/autocomplete
 */
export const selectDepartmentOptions = (state: RootState) => {
  return state.departments.departments.map(dept => ({
    value: dept.id,
    label: dept.name,
    code: dept.code,
    color: dept.colorCode,
  }));
};

// ============================================
// REDUCER
// ============================================

export default departmentsSlice.reducer;
