/**
 * @fileoverview Auth Listener Hook
 * Écoute les événements de déconnexion globaux et synchronise avec Redux
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { logout } from '@/store/slices/authSlice';

export const useAuthListener = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    const handleAuthLogout = (event: CustomEvent) => {
      const { reason } = event.detail || {};
      
      // Nettoyer l'état Redux
      dispatch(logout());
      
      // Log pour debugging
      console.warn('[Auth] Déconnexion automatique:', reason);
      
      // La redirection est déjà gérée par clearAuthAndRedirect
      // mais on peut ajouter une logique supplémentaire ici si nécessaire
    };

    // Écouter l'événement de déconnexion
    window.addEventListener('auth:logout', handleAuthLogout as EventListener);

    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout as EventListener);
    };
  }, [dispatch, router]);
};

export default useAuthListener;
