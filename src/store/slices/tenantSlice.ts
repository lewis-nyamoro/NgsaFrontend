import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { config } from '@/lib/config';

export interface Tenant {
  id: string;
  name: string;
  logo?: string;
  industry: string;
  settings: {
    marketingEnabled: boolean;
    hrEnabled: boolean;
    financesEnabled: boolean;
    gedEnabled: boolean;
  };
  bankAccounts: Array<{
    id: string;
    name: string;
    accountNumber: string;
    balance: number;
  }>;
  minimalEmployees: number;
}

interface TenantState {
  currentTenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: TenantState = {
  currentTenant: null,
  isLoading: false,
  error: null,
};

// Charger depuis localStorage
const loadFromStorage = (): Partial<TenantState> => {
  if (typeof window === 'undefined') return {};
  
  try {
    const tenantStr = localStorage.getItem(config.tenantKey);
    const currentTenant = tenantStr ? JSON.parse(tenantStr) : null;
    
    return { currentTenant };
  } catch (error) {
    console.error('Error loading tenant from storage:', error);
    return {};
  }
};

const tenantSlice = createSlice({
  name: 'tenant',
  initialState: {
    ...initialState,
    ...loadFromStorage(),
  },
  reducers: {
    setTenant: (state, action: PayloadAction<Tenant>) => {
      state.currentTenant = action.payload;
      state.error = null;
      
      // Sauvegarder dans localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(config.tenantKey, JSON.stringify(action.payload));
      }
    },
    updateTenant: (state, action: PayloadAction<Partial<Tenant>>) => {
      if (state.currentTenant) {
        state.currentTenant = { ...state.currentTenant, ...action.payload };
        
        // Mettre à jour localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem(config.tenantKey, JSON.stringify(state.currentTenant));
        }
      }
    },
    clearTenant: (state) => {
      state.currentTenant = null;
      state.error = null;
      
      // Nettoyer localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem(config.tenantKey);
      }
    },
    setTenantLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setTenantError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  setTenant,
  updateTenant,
  clearTenant,
  setTenantLoading,
  setTenantError,
} = tenantSlice.actions;

export default tenantSlice.reducer;
