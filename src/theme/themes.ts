'use client';

import { createTheme, alpha, Theme } from '@mui/material/styles';
import { grey, primary, accent, green, orange, red, info } from './colors';

// ============================================
// TYPES
// ============================================

export type ThemeId = 'aurora' | 'dark' | 'light' | 'ocean' | 'forest';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  description: string;
  preview: {
    primary: string;
    secondary: string;
    background: string;
  };
}

// ============================================
// THEME OPTIONS (metadata for the selector UI)
// ============================================

export const themeOptions: ThemeOption[] = [
  {
    id: 'aurora',
    label: 'Aurora',
    description: 'Marron-rouge professionnel',
    preview: { primary: '#8B3A2F', secondary: '#B45309', background: '#F8F9FA' },
  },
  {
    id: 'dark',
    label: 'Sombre',
    description: 'Mode nuit élégant',
    preview: { primary: '#90CAF9', secondary: '#CE93D8', background: '#121212' },
  },
  {
    id: 'light',
    label: 'Clair',
    description: 'Minimaliste et lumineux',
    preview: { primary: '#1976D2', secondary: '#9C27B0', background: '#FAFAFA' },
  },
  {
    id: 'ocean',
    label: 'Océan',
    description: 'Bleu profond apaisant',
    preview: { primary: '#0277BD', secondary: '#00838F', background: '#F5F9FC' },
  },
  {
    id: 'forest',
    label: 'Forêt',
    description: 'Vert naturel et serein',
    preview: { primary: '#2E7D32', secondary: '#558B2F', background: '#F5FAF5' },
  },
];

// ============================================
// SHARED COMPONENT OVERRIDES FACTORY
// ============================================

function createComponentOverrides(
  greyPalette: Record<number, string>,
  primaryColor: string,
  mode: 'light' | 'dark'
) {
  const borderColor = mode === 'dark' ? 'rgba(255,255,255,0.12)' : greyPalette[200];
  const paperBg = mode === 'dark' ? '#1E1E1E' : '#ffffff';
  const headBg = mode === 'dark' ? 'rgba(255,255,255,0.05)' : greyPalette[50];

  return {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box' as const,
          // Firefox scrollbar
          scrollbarWidth: 'thin' as const,
          scrollbarColor: mode === 'dark'
            ? 'rgba(255, 255, 255, 0.15) transparent'
            : 'rgba(0, 0, 0, 0.12) transparent',
        },
        html: { scrollBehavior: 'smooth' as const },
        body: { backgroundColor: mode === 'dark' ? '#121212' : greyPalette[50] },
        // Modern scrollbar styles — thin, rounded, theme-aware (Webkit)
        '*::-webkit-scrollbar': {
          width: '8px',
          height: '8px',
        },
        '*::-webkit-scrollbar-track': {
          background: 'transparent',
          borderRadius: '4px',
        },
        '*::-webkit-scrollbar-thumb': {
          background: mode === 'dark'
            ? 'rgba(255, 255, 255, 0.15)'
            : 'rgba(0, 0, 0, 0.12)',
          borderRadius: '4px',
          border: '2px solid transparent',
          backgroundClip: 'content-box',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          background: mode === 'dark'
            ? 'rgba(255, 255, 255, 0.3)'
            : 'rgba(0, 0, 0, 0.25)',
          borderRadius: '4px',
          border: '2px solid transparent',
          backgroundClip: 'content-box',
        },
        '*::-webkit-scrollbar-thumb:active': {
          background: alpha(primaryColor, 0.5),
          borderRadius: '4px',
          border: '2px solid transparent',
          backgroundClip: 'content-box',
        },
        '*::-webkit-scrollbar-corner': {
          background: 'transparent',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, padding: '8px 16px', fontWeight: 600 },
        contained: {
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
          '&:hover': { boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.15)' },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 as const },
      styleOverrides: {
        root: { backgroundImage: 'none', border: `1px solid ${borderColor}`, borderRadius: 16 },
        rounded: { borderRadius: 16 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.04)',
          transition: 'box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out',
          '&:hover': { boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.08)' },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: 24, '&:last-child': { paddingBottom: 24 } },
      },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 4, height: 6 } },
    },
    MuiAvatar: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${borderColor}` },
        head: { fontWeight: 600, backgroundColor: headBg },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: `1px solid ${borderColor}`,
          backgroundColor: paperBg,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: paperBg,
          backgroundImage: 'none',
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          backgroundColor: paperBg,
          backgroundImage: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: paperBg,
          backgroundImage: 'none',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: paperBg,
          color: mode === 'dark' ? '#E0E0E0' : greyPalette[800],
          boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '&.Mui-selected': {
            backgroundColor: alpha(primaryColor, 0.08),
            '&:hover': { backgroundColor: alpha(primaryColor, 0.12) },
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: { root: { textTransform: 'none' as const, fontWeight: 600, minHeight: 48 } },
    },
    MuiTabs: {
      styleOverrides: { indicator: { height: 3, borderRadius: '3px 3px 0 0' } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: mode === 'dark' ? '#2D2D2D' : greyPalette[800],
          color: mode === 'dark' ? '#E0E0E0' : '#ffffff',
          fontSize: '0.75rem',
          borderRadius: 8,
          boxShadow: mode === 'dark'
            ? '0 4px 12px rgba(0,0,0,0.5)'
            : '0 4px 12px rgba(0,0,0,0.15)',
        },
        arrow: {
          color: mode === 'dark' ? '#2D2D2D' : greyPalette[800],
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'transparent',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.3)' : greyPalette[400],
          },
        },
        notchedOutline: {
          borderColor: borderColor,
        },
        input: {
          '&::placeholder': {
            color: mode === 'dark' ? 'rgba(255,255,255,0.5)' : greyPalette[400],
            opacity: 1,
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: {
          '&::placeholder': {
            color: mode === 'dark' ? 'rgba(255,255,255,0.5)' : greyPalette[400],
            opacity: 1,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: mode === 'dark' ? 'rgba(255,255,255,0.7)' : greyPalette[600],
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        icon: {
          color: mode === 'dark' ? 'rgba(255,255,255,0.7)' : greyPalette[600],
        },
      },
    },
  };
}

// Shared typography
const sharedTypography = {
  fontFamily: '"Inter Variable", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  h1: { fontWeight: 700, fontSize: '2.5rem', lineHeight: 1.2 },
  h2: { fontWeight: 700, fontSize: '2rem', lineHeight: 1.3 },
  h3: { fontWeight: 600, fontSize: '1.5rem', lineHeight: 1.4 },
  h4: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.4 },
  h5: { fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 },
  h6: { fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.5 },
  subtitle1: { fontWeight: 500, fontSize: '1rem', lineHeight: 1.5 },
  subtitle2: { fontWeight: 500, fontSize: '0.875rem', lineHeight: 1.5 },
  body1: { fontSize: '1rem', lineHeight: 1.5 },
  body2: { fontSize: '0.875rem', lineHeight: 1.5 },
  caption: { fontSize: '0.75rem', lineHeight: 1.5 },
  button: { textTransform: 'none' as const, fontWeight: 600 },
};

// Shared shadows
const lightShadows = [
  'none',
  '0px 1px 2px rgba(0, 0, 0, 0.06)',
  '0px 1px 3px rgba(0, 0, 0, 0.1)',
  '0px 2px 4px rgba(0, 0, 0, 0.06)',
  '0px 4px 6px rgba(0, 0, 0, 0.06)',
  '0px 6px 8px rgba(0, 0, 0, 0.08)',
  '0px 8px 12px rgba(0, 0, 0, 0.08)',
  '0px 12px 16px rgba(0, 0, 0, 0.08)',
  '0px 16px 24px rgba(0, 0, 0, 0.08)',
  '0px 20px 28px rgba(0, 0, 0, 0.1)',
  '0px 24px 32px rgba(0, 0, 0, 0.1)',
  '0px 28px 36px rgba(0, 0, 0, 0.1)',
  '0px 32px 40px rgba(0, 0, 0, 0.12)',
  '0px 36px 44px rgba(0, 0, 0, 0.12)',
  '0px 40px 48px rgba(0, 0, 0, 0.12)',
  '0px 44px 52px rgba(0, 0, 0, 0.14)',
  '0px 48px 56px rgba(0, 0, 0, 0.14)',
  '0px 52px 60px rgba(0, 0, 0, 0.14)',
  '0px 56px 64px rgba(0, 0, 0, 0.16)',
  '0px 60px 68px rgba(0, 0, 0, 0.16)',
  '0px 64px 72px rgba(0, 0, 0, 0.16)',
  '0px 68px 76px rgba(0, 0, 0, 0.18)',
  '0px 72px 80px rgba(0, 0, 0, 0.18)',
  '0px 76px 84px rgba(0, 0, 0, 0.18)',
  '0px 80px 88px rgba(0, 0, 0, 0.2)',
] as unknown as Theme['shadows'];

const darkShadows = [
  'none',
  '0px 1px 2px rgba(0, 0, 0, 0.3)',
  '0px 1px 3px rgba(0, 0, 0, 0.4)',
  '0px 2px 4px rgba(0, 0, 0, 0.3)',
  '0px 4px 6px rgba(0, 0, 0, 0.3)',
  '0px 6px 8px rgba(0, 0, 0, 0.35)',
  '0px 8px 12px rgba(0, 0, 0, 0.35)',
  '0px 12px 16px rgba(0, 0, 0, 0.35)',
  '0px 16px 24px rgba(0, 0, 0, 0.35)',
  '0px 20px 28px rgba(0, 0, 0, 0.4)',
  '0px 24px 32px rgba(0, 0, 0, 0.4)',
  '0px 28px 36px rgba(0, 0, 0, 0.4)',
  '0px 32px 40px rgba(0, 0, 0, 0.45)',
  '0px 36px 44px rgba(0, 0, 0, 0.45)',
  '0px 40px 48px rgba(0, 0, 0, 0.45)',
  '0px 44px 52px rgba(0, 0, 0, 0.5)',
  '0px 48px 56px rgba(0, 0, 0, 0.5)',
  '0px 52px 60px rgba(0, 0, 0, 0.5)',
  '0px 56px 64px rgba(0, 0, 0, 0.55)',
  '0px 60px 68px rgba(0, 0, 0, 0.55)',
  '0px 64px 72px rgba(0, 0, 0, 0.55)',
  '0px 68px 76px rgba(0, 0, 0, 0.6)',
  '0px 72px 80px rgba(0, 0, 0, 0.6)',
  '0px 76px 84px rgba(0, 0, 0, 0.6)',
  '0px 80px 88px rgba(0, 0, 0, 0.65)',
] as unknown as Theme['shadows'];

// ============================================
// 1. AURORA — Marron-rouge professionnel (thème actuel)
// ============================================

const auroraTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { light: primary[300], main: primary[500], dark: primary[700], contrastText: '#ffffff' },
    secondary: { light: accent[300], main: accent[500], dark: accent[700], contrastText: '#ffffff' },
    success: { light: green[400], main: green[500], dark: green[700], contrastText: '#ffffff' },
    warning: { light: orange[400], main: orange[500], dark: orange[700], contrastText: '#ffffff' },
    error: { light: red[300], main: red[500], dark: red[700], contrastText: '#ffffff' },
    info: { light: info[300], main: info[500], dark: info[700], contrastText: '#ffffff' },
    grey: grey as any,
    text: { primary: grey[800], secondary: grey[500], disabled: grey[400] },
    background: { default: grey[50], paper: '#ffffff' },
    divider: grey[200],
    action: {
      active: grey[500],
      hover: alpha(grey[500], 0.08),
      selected: alpha(grey[500], 0.12),
      disabled: grey[400],
      disabledBackground: grey[200],
      focus: alpha(grey[500], 0.12),
    },
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  shadows: lightShadows,
  components: createComponentOverrides(grey, primary[500], 'light') as any,
});

// ============================================
// 2. DARK — Mode sombre élégant
// ============================================

const darkGrey = {
  50: '#1A1A2E',
  100: '#16213E',
  200: '#2A2D3E',
  300: '#3D4155',
  400: '#6B7280',
  500: '#9CA3AF',
  600: '#D1D5DB',
  700: '#E5E7EB',
  800: '#F3F4F6',
  900: '#F9FAFB',
  950: '#FFFFFF',
};

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { light: '#64B5F6', main: '#90CAF9', dark: '#42A5F5', contrastText: '#000000' },
    secondary: { light: '#CE93D8', main: '#AB47BC', dark: '#8E24AA', contrastText: '#ffffff' },
    success: { light: '#81C784', main: '#66BB6A', dark: '#388E3C', contrastText: '#000000' },
    warning: { light: '#FFB74D', main: '#FFA726', dark: '#F57C00', contrastText: '#000000' },
    error: { light: '#EF5350', main: '#F44336', dark: '#D32F2F', contrastText: '#ffffff' },
    info: { light: '#4FC3F7', main: '#29B6F6', dark: '#0288D1', contrastText: '#000000' },
    grey: darkGrey as any,
    text: { primary: '#E0E0E0', secondary: '#9CA3AF', disabled: '#6B7280' },
    background: { default: '#0F0F1A', paper: '#1A1A2E' },
    divider: 'rgba(255, 255, 255, 0.12)',
    action: {
      active: '#9CA3AF',
      hover: 'rgba(255, 255, 255, 0.08)',
      selected: 'rgba(255, 255, 255, 0.12)',
      disabled: '#6B7280',
      disabledBackground: 'rgba(255, 255, 255, 0.12)',
      focus: 'rgba(255, 255, 255, 0.12)',
    },
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  shadows: darkShadows,
  components: createComponentOverrides(darkGrey, '#90CAF9', 'dark') as any,
});

// ============================================
// 3. LIGHT — Minimaliste et lumineux
// ============================================

const lightGrey = {
  50: '#FAFAFA',
  100: '#F5F5F5',
  200: '#EEEEEE',
  300: '#E0E0E0',
  400: '#BDBDBD',
  500: '#9E9E9E',
  600: '#757575',
  700: '#616161',
  800: '#424242',
  900: '#212121',
  950: '#121212',
};

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { light: '#64B5F6', main: '#1976D2', dark: '#1565C0', contrastText: '#ffffff' },
    secondary: { light: '#CE93D8', main: '#9C27B0', dark: '#7B1FA2', contrastText: '#ffffff' },
    success: { light: green[400], main: green[500], dark: green[700], contrastText: '#ffffff' },
    warning: { light: orange[400], main: orange[500], dark: orange[700], contrastText: '#ffffff' },
    error: { light: red[300], main: red[500], dark: red[700], contrastText: '#ffffff' },
    info: { light: '#4FC3F7', main: '#0288D1', dark: '#01579B', contrastText: '#ffffff' },
    grey: lightGrey as any,
    text: { primary: '#212121', secondary: '#757575', disabled: '#BDBDBD' },
    background: { default: '#FAFAFA', paper: '#FFFFFF' },
    divider: '#EEEEEE',
    action: {
      active: '#757575',
      hover: alpha('#757575', 0.08),
      selected: alpha('#757575', 0.12),
      disabled: '#BDBDBD',
      disabledBackground: '#EEEEEE',
      focus: alpha('#757575', 0.12),
    },
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  shadows: lightShadows,
  components: createComponentOverrides(lightGrey, '#1976D2', 'light') as any,
});

// ============================================
// 4. OCEAN — Bleu profond apaisant
// ============================================

const oceanGrey = {
  50: '#F5F9FC',
  100: '#E8F0F7',
  200: '#D1E1EE',
  300: '#B3CCE0',
  400: '#7FA8C9',
  500: '#5A8AAF',
  600: '#3D6D8F',
  700: '#2A5270',
  800: '#1B3A52',
  900: '#0F2538',
  950: '#081520',
};

const oceanTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { light: '#4FC3F7', main: '#0277BD', dark: '#01579B', contrastText: '#ffffff' },
    secondary: { light: '#4DD0E1', main: '#00838F', dark: '#006064', contrastText: '#ffffff' },
    success: { light: '#81C784', main: '#43A047', dark: '#2E7D32', contrastText: '#ffffff' },
    warning: { light: '#FFB74D', main: '#FB8C00', dark: '#E65100', contrastText: '#ffffff' },
    error: { light: '#EF5350', main: '#E53935', dark: '#C62828', contrastText: '#ffffff' },
    info: { light: '#4FC3F7', main: '#039BE5', dark: '#0277BD', contrastText: '#ffffff' },
    grey: oceanGrey as any,
    text: { primary: '#1B3A52', secondary: '#5A8AAF', disabled: '#7FA8C9' },
    background: { default: '#F5F9FC', paper: '#FFFFFF' },
    divider: '#D1E1EE',
    action: {
      active: '#5A8AAF',
      hover: alpha('#5A8AAF', 0.08),
      selected: alpha('#5A8AAF', 0.12),
      disabled: '#7FA8C9',
      disabledBackground: '#D1E1EE',
      focus: alpha('#5A8AAF', 0.12),
    },
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  shadows: lightShadows,
  components: createComponentOverrides(oceanGrey, '#0277BD', 'light') as any,
});

// ============================================
// 5. FOREST — Vert naturel et serein
// ============================================

const forestGrey = {
  50: '#F5FAF5',
  100: '#E8F5E9',
  200: '#D5E8D4',
  300: '#B8D4B6',
  400: '#81A97E',
  500: '#5D8A5A',
  600: '#3E6B3C',
  700: '#2D5230',
  800: '#1E3A22',
  900: '#122516',
  950: '#0A150C',
};

const forestTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { light: '#81C784', main: '#2E7D32', dark: '#1B5E20', contrastText: '#ffffff' },
    secondary: { light: '#AED581', main: '#558B2F', dark: '#33691E', contrastText: '#ffffff' },
    success: { light: '#81C784', main: '#43A047', dark: '#2E7D32', contrastText: '#ffffff' },
    warning: { light: '#FFB74D', main: '#FB8C00', dark: '#E65100', contrastText: '#ffffff' },
    error: { light: '#EF5350', main: '#E53935', dark: '#C62828', contrastText: '#ffffff' },
    info: { light: '#4FC3F7', main: '#039BE5', dark: '#0277BD', contrastText: '#ffffff' },
    grey: forestGrey as any,
    text: { primary: '#1E3A22', secondary: '#5D8A5A', disabled: '#81A97E' },
    background: { default: '#F5FAF5', paper: '#FFFFFF' },
    divider: '#D5E8D4',
    action: {
      active: '#5D8A5A',
      hover: alpha('#5D8A5A', 0.08),
      selected: alpha('#5D8A5A', 0.12),
      disabled: '#81A97E',
      disabledBackground: '#D5E8D4',
      focus: alpha('#5D8A5A', 0.12),
    },
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  shadows: lightShadows,
  components: createComponentOverrides(forestGrey, '#2E7D32', 'light') as any,
});

// ============================================
// THEME MAP
// ============================================

export const themes: Record<ThemeId, Theme> = {
  aurora: auroraTheme,
  dark: darkTheme,
  light: lightTheme,
  ocean: oceanTheme,
  forest: forestTheme,
};

export const DEFAULT_THEME_ID: ThemeId = 'aurora';
