import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { config } from '@/lib/config';

// User type adapté à la réponse API
export interface User {
  id: number;
  login: string;
  nom: string;
  email: string;
  telephone?: string;
  role: string;
  companyName: string;
  companyId: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Charger les données depuis localStorage au démarrage
const loadFromStorage = (): Partial<AuthState> => {
  if (typeof window === 'undefined') return {};
  
  try {
    const token = localStorage.getItem(config.tokenKey);
    const refreshToken = localStorage.getItem(config.refreshTokenKey);
    const userStr = localStorage.getItem(config.userKey);
    const user = userStr ? JSON.parse(userStr) : null;
    
    return {
      token,
      refreshToken,
      user,
      isAuthenticated: !!token && !!user,
    };
  } catch (error) {
    console.error('Error loading auth from storage:', error);
    return {};
  }
};

const authSlice = createSlice({
  name: 'auth',
  // Don't load from storage during initialization to avoid hydration mismatch
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string; refreshToken: string }>) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.error = null;
      
      // Sauvegarder dans localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(config.tokenKey, action.payload.token);
        localStorage.setItem(config.refreshTokenKey, action.payload.refreshToken);
        localStorage.setItem(config.userKey, JSON.stringify(action.payload.user));
      }
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      
      // Nettoyer localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem(config.tokenKey);
        localStorage.removeItem(config.refreshTokenKey);
        localStorage.removeItem(config.userKey);
      }
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        
        // Mettre à jour localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem(config.userKey, JSON.stringify(state.user));
        }
      }
    },
    updateToken: (state, action: PayloadAction<{ token: string; refreshToken?: string }>) => {
      state.token = action.payload.token;
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
      }
      
      // Mettre à jour localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(config.tokenKey, action.payload.token);
        if (action.payload.refreshToken) {
          localStorage.setItem(config.refreshTokenKey, action.payload.refreshToken);
        }
      }
    },
    // Hydrate auth state from localStorage (call this in useEffect on client)
    hydrateFromStorage: (state) => {
      if (typeof window === 'undefined') return;
      
      try {
        const token = localStorage.getItem(config.tokenKey);
        const refreshToken = localStorage.getItem(config.refreshTokenKey);
        const userStr = localStorage.getItem(config.userKey);
        const user = userStr ? JSON.parse(userStr) : null;
        
        if (token && user) {
          state.token = token;
          state.refreshToken = refreshToken;
          state.user = user;
          state.isAuthenticated = true;
        }
      } catch (error) {
        console.error('Error hydrating auth from storage:', error);
      }
    },
    // Set credentials (for useAuth hook)
    setCredentials: (state, action: PayloadAction<{ user: User; token: string; refreshToken: string | null }>) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.error = null;
      
      // Save to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(config.tokenKey, action.payload.token);
        if (action.payload.refreshToken) {
          localStorage.setItem(config.refreshTokenKey, action.payload.refreshToken);
        }
        localStorage.setItem(config.userKey, JSON.stringify(action.payload.user));
      }
    },
    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  updateUser,
  updateToken,
  hydrateFromStorage,
  setCredentials,
  setLoading,
} = authSlice.actions;

export default authSlice.reducer;
