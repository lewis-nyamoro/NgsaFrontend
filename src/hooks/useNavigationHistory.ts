/**
 * @fileoverview Hook pour gérer l'historique de navigation
 * Permet de suivre et contrôler la navigation avec les flèches du navigateur
 */

import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';

interface NavigationState {
  canGoBack: boolean;
  canGoForward: boolean;
  currentPath: string;
}

export const useNavigationHistory = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [navigationState, setNavigationState] = useState<NavigationState>({
    canGoBack: false,
    canGoForward: false,
    currentPath: pathname,
  });

  // Mettre à jour l'état de navigation quand le pathname change
  useEffect(() => {
    setNavigationState((prev) => ({
      ...prev,
      currentPath: pathname,
      canGoBack: window.history.length > 1,
      canGoForward: false, // Next.js ne fournit pas cette info directement
    }));
  }, [pathname]);

  // Écouter les événements de navigation du navigateur
  useEffect(() => {
    const handlePopState = () => {
      setNavigationState((prev) => ({
        ...prev,
        canGoBack: window.history.length > 1,
        canGoForward: false,
      }));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fonction pour naviguer en arrière
  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      router.back();
    }
  }, [router]);

  // Fonction pour naviguer en avant
  const goForward = useCallback(() => {
    router.forward();
  }, [router]);

  // Fonction pour naviguer vers une route spécifique
  const navigateTo = useCallback(
    (path: string) => {
      router.push(path);
    },
    [router]
  );

  return {
    ...navigationState,
    goBack,
    goForward,
    navigateTo,
  };
};
