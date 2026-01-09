/**
 * @fileoverview UI Preferences Slice
 * Manages UI display mode: 'full' (Complet) or 'essential' (Essentiel)
 * Persisted in localStorage for user preference retention
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// ============================================
// TYPES
// ============================================

export type DisplayMode = 'full' | 'essential';

export interface UIState {
  displayMode: DisplayMode;
  sidebarCollapsed: boolean;
}

// ============================================
// STORAGE HELPERS
// ============================================

const STORAGE_KEY = 'ngia_ui_preferences';

const loadFromStorage = (): Partial<UIState> => {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const saveToStorage = (state: UIState) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
};

// ============================================
// INITIAL STATE
// ============================================

const storedPrefs = loadFromStorage();

const initialState: UIState = {
  displayMode: storedPrefs.displayMode || 'full',
  sidebarCollapsed: storedPrefs.sidebarCollapsed || false,
};

// ============================================
// SLICE
// ============================================

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setDisplayMode: (state, action: PayloadAction<DisplayMode>) => {
      state.displayMode = action.payload;
      saveToStorage(state);
    },
    toggleDisplayMode: (state) => {
      state.displayMode = state.displayMode === 'full' ? 'essential' : 'full';
      saveToStorage(state);
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
      saveToStorage(state);
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      saveToStorage(state);
    },
  },
});

// ============================================
// EXPORTS
// ============================================

export const { 
  setDisplayMode, 
  toggleDisplayMode, 
  setSidebarCollapsed, 
  toggleSidebar 
} = uiSlice.actions;

export default uiSlice.reducer;

// ============================================
// SELECTORS
// ============================================

export const selectDisplayMode = (state: { ui: UIState }) => state.ui.displayMode;
export const selectIsEssentialMode = (state: { ui: UIState }) => state.ui.displayMode === 'essential';
export const selectIsFullMode = (state: { ui: UIState }) => state.ui.displayMode === 'full';
