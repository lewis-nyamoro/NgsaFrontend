'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import { ThemeId, themes, DEFAULT_THEME_ID } from './themes';
import { Theme } from '@mui/material/styles';

// ============================================
// TYPES
// ============================================

interface ThemeContextValue {
  themeId: ThemeId;
  theme: Theme;
  setThemeId: (id: ThemeId) => void;
}

// ============================================
// CONTEXT
// ============================================

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'nyamoro-theme-id';

// ============================================
// PROVIDER
// ============================================

interface AppThemeProviderProps {
  children: ReactNode;
}

export function AppThemeProvider({ children }: AppThemeProviderProps) {
  const [themeId, setThemeIdState] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [mounted, setMounted] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
      if (stored && themes[stored]) {
        setThemeIdState(stored);
      }
    } catch {
      // localStorage unavailable (SSR, private browsing, etc.)
    }
    setMounted(true);
  }, []);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  const theme = useMemo(() => themes[themeId], [themeId]);

  const value = useMemo<ThemeContextValue>(
    () => ({ themeId, theme, setThemeId }),
    [themeId, theme, setThemeId]
  );

  // Prevent flash of wrong theme during SSR hydration
  if (!mounted) {
    return (
      <ThemeContext.Provider value={{ themeId: DEFAULT_THEME_ID, theme: themes[DEFAULT_THEME_ID], setThemeId }}>
        {children}
      </ThemeContext.Provider>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// ============================================
// HOOK
// ============================================

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within an AppThemeProvider');
  }
  return context;
}
