'use client';

import React from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Backdrop,
  Paper,
  Skeleton,
  LinearProgress,
  Button,
} from '@mui/material';

// ============================================
// TYPES
// ============================================

export interface LoaderProps {
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  message?: string;
  fullScreen?: boolean;
  backdrop?: boolean;
  variant?: 'circular' | 'linear' | 'skeleton' | 'dots';
}

export interface PageLoaderProps {
  message?: string;
  height?: number | string;
  size?: 'small' | 'medium' | 'large';
}

export interface TableLoaderProps {
  rows?: number;
  columns?: number;
  height?: number;
}

export interface ButtonLoaderProps {
  children: React.ReactNode;
  loading?: boolean;
  variant?: 'text' | 'outlined' | 'contained';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  onClick?: () => void;
  fullWidth?: boolean;
}

// ============================================
// COMPOSANTS
// ============================================

// Loader principal réutilisable
export function Loader({
  size = 'medium',
  color = 'primary',
  message,
  fullScreen = false,
  backdrop = false,
  variant = 'circular',
}: LoaderProps) {
  const getSizeValue = () => {
    switch (size) {
      case 'small': return 24;
      case 'medium': return 40;
      case 'large': return 56;
      default: return 40;
    }
  };

  const renderLoader = () => {
    switch (variant) {
      case 'linear':
        return <LinearProgress color={color} sx={{ width: 200 }} />;
      case 'skeleton':
        return (
          <Box sx={{ width: 200 }}>
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="rectangular" width="100%" height={40} sx={{ my: 1 }} />
            <Skeleton variant="text" width="40%" />
          </Box>
        );
      case 'dots':
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: `${color}.main`,
                  animation: 'pulse 1.4s infinite',
                  animationDelay: `${i * 0.16}s`,
                }}
              />
            ))}
          </Box>
        );
      default:
        return <CircularProgress size={getSizeValue()} color={color} />;
    }
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        p: 3,
        ...(fullScreen && {
          minHeight: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          bgcolor: 'rgba(255, 255, 255, 0.9)',
          zIndex: 9999,
        }),
      }}
    >
      {renderLoader()}
      {message && (
        <Typography variant="body2" color="text.secondary" align="center">
          {message}
        </Typography>
      )}
    </Box>
  );

  if (backdrop) {
    return (
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'rgba(0, 0, 0, 0.5)',
        }}
        open={true}
      >
        {content}
      </Backdrop>
    );
  }

  return content;
}

// Loader pour les pages
export function PageLoader({ message = 'Chargement...', height = 400, size = 'medium' }: PageLoaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height,
        gap: 2,
      }}
    >
      <CircularProgress size={size === 'small' ? 32 : size === 'large' ? 56 : 40} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  );
}

// Loader pour les tables
export function TableLoader({ rows = 5, columns = 4, height = 60 }: TableLoaderProps) {
  return (
    <Box>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Box
          key={rowIndex}
          sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            p: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              variant="rectangular"
              height={24}
              width={colIndex === 0 ? 200 : 100}
              sx={{ flex: colIndex === 0 ? 'none' : 1 }}
            />
          ))}
        </Box>
      ))}
    </Box>
  );
}

// Loader pour les boutons
export function ButtonLoader({
  children,
  loading = false,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  disabled = false,
  onClick,
  fullWidth = false,
}: ButtonLoaderProps) {
  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      disabled={disabled || loading}
      onClick={onClick}
      fullWidth={fullWidth}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
      sx={{
        '& .MuiButton-startIcon': {
          marginLeft: loading ? 0 : undefined,
        },
      }}
    >
      {loading ? 'Chargement...' : children}
    </Button>
  );
}

// Loader pour les cartes
export function CardLoader({ height = 200 }: { height?: number }) {
  return (
    <Paper sx={{ p: 2, height }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Skeleton variant="rectangular" height={32} width="60%" />
        <Skeleton variant="text" />
        <Skeleton variant="text" width="80%" />
        <Skeleton variant="rectangular" height={40} />
      </Box>
    </Paper>
  );
}

// Loader pour les sidebar
export function SidebarLoader() {
  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Skeleton variant="rectangular" height={40} />
      <Skeleton variant="rectangular" height={30} />
      <Skeleton variant="rectangular" height={30} />
      <Skeleton variant="rectangular" height={30} />
    </Box>
  );
}

// Loader inline pour les formulaires
export function InlineLoader({ message }: { message?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
      <CircularProgress size={16} />
      {message && (
        <Typography variant="caption" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );
}

// Animation CSS pour les dots
export const loaderStyles = (
  <style jsx>{`
    @keyframes pulse {
      0%, 80%, 100% {
        transform: scale(0);
        opacity: 0.5;
      }
      40% {
        transform: scale(1);
        opacity: 1;
      }
    }
  `}</style>
);

export default Loader;
