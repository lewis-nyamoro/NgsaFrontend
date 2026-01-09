/**
 * @fileoverview Protected Layout
 * Layout for authenticated pages with sidebar and header
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCredentials, setLoading } from '@/store/slices/authSlice';
import { authService } from '@/features/auth/services/authService';
import { ROUTES } from '@/core/constants';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import Footer from '@/components/layout/Footer';
import { NavigationLoader } from '@/components/common/layout/NavigationLoader';

// ============================================
// COMPONENT
// ============================================

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate auth state from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const token = authService.getToken();
    const storedUser = authService.getStoredUser();

    if (token && storedUser && !isAuthenticated) {
      dispatch(
        setCredentials({
          user: storedUser,
          token,
          refreshToken: null,
        })
      );
    }

    dispatch(setLoading(false));
    setHydrated(true);
  }, [dispatch, isAuthenticated]);

  // Redirect if not authenticated
  useEffect(() => {
    if (hydrated && !isLoading && !isAuthenticated) {
      router.push(ROUTES.login);
    }
  }, [hydrated, isLoading, isAuthenticated, router]);

  // Show loading spinner during hydration
  if (!hydrated || isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Don't render if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          transition: 'margin-left 0.3s',
        }}
      >
        {/* Header */}
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        {/* Page Content */}
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: 'background.default',
          }}
        >
          <NavigationLoader>
            {children}
          </NavigationLoader>
        </Box>

        {/* Footer */}
        <Footer />
      </Box>
    </Box>
  );
}
