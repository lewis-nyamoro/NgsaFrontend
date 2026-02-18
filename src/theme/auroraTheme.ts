'use client';

import { createTheme, alpha } from '@mui/material/styles';
import { grey, primary, accent, green, orange, red, info } from './colors';

// Palette professionnelle — marron-rouge, gris ardoise, ambre foncé
const auroraTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      light: primary[300],
      main: primary[500],
      dark: primary[700],
      contrastText: '#ffffff',
    },
    secondary: {
      light: accent[300],
      main: accent[500],
      dark: accent[700],
      contrastText: '#ffffff',
    },
    success: {
      light: green[400],
      main: green[500],
      dark: green[700],
      contrastText: '#ffffff',
    },
    warning: {
      light: orange[400],
      main: orange[500],
      dark: orange[700],
      contrastText: '#ffffff',
    },
    error: {
      light: red[300],
      main: red[500],
      dark: red[700],
      contrastText: '#ffffff',
    },
    info: {
      light: info[300],
      main: info[500],
      dark: info[700],
      contrastText: '#ffffff',
    },
    grey: grey as any,
    text: {
      primary: grey[800],
      secondary: grey[500],
      disabled: grey[400],
    },
    background: {
      default: grey[50],
      paper: '#ffffff',
    },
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
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    h6: {
      fontWeight: 600,
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    subtitle1: {
      fontWeight: 500,
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    subtitle2: {
      fontWeight: 500,
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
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
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
        },
        html: {
          scrollBehavior: 'smooth',
        },
        body: {
          backgroundColor: grey[50],
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          fontWeight: 600,
        },
        contained: {
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${grey[200]}`,
          borderRadius: 16,
        },
        rounded: {
          borderRadius: 16,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${grey[200]}`,
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.04)',
          transition: 'box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out',
          '&:hover': {
            boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.08)',
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 24,
          '&:last-child': {
            paddingBottom: 24,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          height: 6,
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${grey[200]}`,
        },
        head: {
          fontWeight: 600,
          backgroundColor: grey[50],
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: `1px solid ${grey[200]}`,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: grey[800],
          boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '&.Mui-selected': {
            backgroundColor: alpha(primary[500], 0.08),
            '&:hover': {
              backgroundColor: alpha(primary[500], 0.12),
            },
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 48,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: '3px 3px 0 0',
        },
      },
    },
  },
});

export default auroraTheme;
