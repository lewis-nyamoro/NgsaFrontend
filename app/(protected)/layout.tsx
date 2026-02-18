/**
 * @fileoverview Protected Layout
 * Layout for authenticated pages with sidebar and header
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box } from '@mui/material';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCredentials, setLoading } from '@/store/slices/authSlice';
import { authService } from '@/features/auth/services/authService';
import { ROUTES } from '@/core/constants';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import Footer from '@/components/layout/Footer';
import { NavigationLoader } from '@/components/common/layout/NavigationLoader';
import { PageLoading } from '@/components/animations/LoadingOverlay';
import { NavigationProgress } from '@/components/common/navigation';
import { useActiveBatchesWatcher } from '@/features/uploads/hooks/useActiveBatchesWatcher';

// ============================================
// COMPONENT
// ============================================

function ActiveBatchesWatcher() {
  useActiveBatchesWatcher();
  return null;
}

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

    if (token && storedUser) {
      // Toujours restaurer les credentials si on a un token valide
      dispatch(
        setCredentials({
          user: storedUser,
          token,
          refreshToken: null,
        })
      );
      dispatch(setLoading(false));
      setHydrated(true);
    } else {
      // Pas de token, on peut rediriger
      dispatch(setLoading(false));
      setHydrated(true);
    }
  }, [dispatch]);

  // Redirect if not authenticated - vérifie aussi localStorage comme backup
  useEffect(() => {
    if (!hydrated || isLoading) return;
    
    // Double vérification avec localStorage pour éviter les redirections erronées
    const token = authService.getToken();
    const storedUser = authService.getStoredUser();
    
    if (!isAuthenticated && !token && !storedUser) {
      router.push(ROUTES.login);
    } else if (!isAuthenticated && token && storedUser) {
      // Token présent mais state pas encore sync - recharger les credentials
      dispatch(
        setCredentials({
          user: storedUser,
          token,
          refreshToken: null,
        })
      );
    }
  }, [hydrated, isLoading, isAuthenticated, router, dispatch]);

  // Show loading spinner during hydration
  if (!hydrated || isLoading) {
    return <PageLoading message="Chargement de l'application..." height="100vh" />;
  }

  // Don't render if not authenticated - mais vérifie localStorage d'abord
  if (!isAuthenticated) {
    const token = authService.getToken();
    const storedUser = authService.getStoredUser();
    // Si on a un token valide en localStorage, ne pas retourner null (évite le flash)
    if (token && storedUser) {
      return <PageLoading message="Restauration de la session..." height="100vh" />;
    }
    return null;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Surveillance globale des batches actifs */}
      <ActiveBatchesWatcher />

      {/* Navigation Progress Indicator */}
      <NavigationProgress />
      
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
