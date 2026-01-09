/**
 * @fileoverview Token Manager
 * Gestion centralisée des tokens avec les meilleures pratiques de sécurité
 */

import { STORAGE_KEYS } from '../constants';

// ============================================
// TYPES
// ============================================
export interface TokenData {
  token: string;
  expiresIn?: number;
  expirationTime?: number;
}

// ============================================
// STORAGE HELPERS (SSR-safe)
// ============================================
const storage = {
  get: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(key);
  },
  set: (key: string, value: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, value);
  },
  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },
};

// ============================================
// TOKEN MANAGER
// ============================================
export const tokenManager = {
  /**
   * Récupérer le token d'authentification
   */
  getToken: (): string | null => {
    return storage.get(STORAGE_KEYS.AUTH_TOKEN);
  },

  /**
   * Stocker le token d'authentification
   */
  setToken: (token: string, expiresIn?: number): void => {
    storage.set(STORAGE_KEYS.AUTH_TOKEN, token);

    // Stocker l'heure d'expiration si fournie
    if (expiresIn) {
      const expirationTime = Date.now() + expiresIn;
      storage.set('token_expiration', expirationTime.toString());
    }
  },

  /**
   * Récupérer le refresh token
   */
  getRefreshToken: (): string | null => {
    return storage.get(STORAGE_KEYS.REFRESH_TOKEN);
  },

  /**
   * Stocker le refresh token
   */
  setRefreshToken: (refreshToken: string): void => {
    storage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  },

  /**
   * Vérifier si le token est expiré
   */
  isTokenExpired: (): boolean => {
    const expirationTime = storage.get('token_expiration');
    
    if (!expirationTime) {
      return false; // Si pas d'expiration stockée, on considère que le token est valide
    }

    return Date.now() >= parseInt(expirationTime, 10);
  },

  /**
   * Obtenir le temps restant avant expiration (en ms)
   */
  getTimeUntilExpiration: (): number | null => {
    const expirationTime = storage.get('token_expiration');
    
    if (!expirationTime) {
      return null;
    }

    const timeLeft = parseInt(expirationTime, 10) - Date.now();
    return timeLeft > 0 ? timeLeft : 0;
  },

  /**
   * Nettoyer tous les tokens
   */
  clearTokens: (): void => {
    storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
    storage.remove('token_expiration');
    storage.remove(STORAGE_KEYS.USER);
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated: (): boolean => {
    const token = tokenManager.getToken();
    return !!token && !tokenManager.isTokenExpired();
  },

  /**
   * Décoder le payload du JWT (sans vérification de signature)
   * Attention: Ne pas utiliser pour la validation, uniquement pour lire les infos
   */
  decodeToken: (token: string): Record<string, any> | null => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  /**
   * Obtenir les informations utilisateur depuis le token
   */
  getUserFromToken: (): Record<string, any> | null => {
    const token = tokenManager.getToken();
    if (!token) return null;
    return tokenManager.decodeToken(token);
  },
};

// ============================================
// AUTO REFRESH SCHEDULER (Optionnel)
// ============================================
let refreshTimer: NodeJS.Timeout | null = null;

export const scheduleTokenRefresh = (
  refreshCallback: () => Promise<void>,
  bufferTime: number = 5 * 60 * 1000 // 5 minutes avant expiration
): void => {
  // Nettoyer le timer existant
  if (refreshTimer) {
    clearTimeout(refreshTimer);
  }

  const timeUntilExpiration = tokenManager.getTimeUntilExpiration();

  if (timeUntilExpiration && timeUntilExpiration > bufferTime) {
    const refreshTime = timeUntilExpiration - bufferTime;

    refreshTimer = setTimeout(async () => {
      try {
        await refreshCallback();
        // Reprogrammer le prochain refresh
        scheduleTokenRefresh(refreshCallback, bufferTime);
      } catch (error) {
        console.error('Failed to refresh token:', error);
      }
    }, refreshTime);
  }
};

export const cancelTokenRefresh = (): void => {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }
};
