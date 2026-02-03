/**
 * @fileoverview API Client with interceptors and error handling
 * Centralized HTTP client configuration using Axios
 */

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { API_CONFIG, STORAGE_KEYS, ERROR_MESSAGES } from '../constants';
import { API_ENDPOINTS } from './endpoints';

// ============================================
// TYPES
// ============================================
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T = unknown> {
  data: T;
  success: boolean;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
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
// TOKEN REFRESH STATE
// ============================================
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

// ============================================
// TOKEN VALIDATION
// ============================================
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000;
    const currentTime = Date.now();
    const bufferTime = 60000; // 1 minute de marge
    return currentTime >= (expirationTime - bufferTime);
  } catch {
    return true;
  }
};

const validateAuthentication = (): boolean => {
  const token = storage.get(STORAGE_KEYS.AUTH_TOKEN);
  
  if (!token) {
    return false;
  }
  
  if (isTokenExpired(token)) {
    return false;
  }
  
  return true;
};

const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

const onTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

// ============================================
// CREATE API CLIENT
// ============================================
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_CONFIG.baseUrl,
    timeout: API_CONFIG.timeout,
    withCredentials: true, // Ajoute les cookies et credentials CORS
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  // Request Interceptor
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Exclure les endpoints publics de la vérification d'authentification
      const publicEndpoints = [
        API_ENDPOINTS.auth.login,
        API_ENDPOINTS.auth.register,
        API_ENDPOINTS.auth.forgotPassword,
        API_ENDPOINTS.auth.resetPassword,
      ];
      
      const isPublicEndpoint = publicEndpoints.some(endpoint => 
        config.url?.includes(endpoint)
      );
      
      // Vérifier l'authentification pour les endpoints protégés
      if (!isPublicEndpoint) {
        const isAuthenticated = validateAuthentication();
        
        if (!isAuthenticated) {
          // Annuler la requête et déconnecter l'utilisateur
          clearAuthAndRedirect();
          return Promise.reject({
            message: 'Session expirée ou invalide',
            code: 'AUTH_REQUIRED',
            status: 401,
          });
        }
      }
      
      const token = storage.get(STORAGE_KEYS.AUTH_TOKEN);
      
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add request timestamp for debugging
      (config as any).metadata = { startTime: Date.now() };

      return config;
    },
    (error: AxiosError) => {
      console.error('[API Request Error]', error);
      return Promise.reject(error);
    }
  );

  // Response Interceptor
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      // Log response time in development
      if (process.env.NODE_ENV === 'development') {
        const duration = Date.now() - (response.config as any).metadata?.startTime;
        console.debug(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`);
      }
      return response;
    },
    async (error: AxiosError<ApiError>) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Handle 401 - Token expired
      if (error.response?.status === 401 && !originalRequest._retry) {
        // Éviter les boucles infinies
        if (originalRequest.url?.includes('/refresh-token')) {
          // Si le refresh token lui-même échoue, déconnecter l'utilisateur
          clearAuthAndRedirect();
          return Promise.reject(error);
        }

        originalRequest._retry = true;

        // Si un refresh est déjà en cours, attendre qu'il se termine
        if (isRefreshing) {
          return new Promise((resolve) => {
            subscribeTokenRefresh((token: string) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(client(originalRequest));
            });
          });
        }

        isRefreshing = true;

        try {
          const currentToken = storage.get(STORAGE_KEYS.AUTH_TOKEN);

          if (!currentToken) {
            throw new Error('No token available');
          }

          // Appel API de refresh avec le token actuel dans le header
          const response = await axios.post(
            `${API_CONFIG.baseUrl}${API_ENDPOINTS.auth.refresh}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${currentToken}`,
              },
            }
          );

          const { token, expiresIn } = response.data;

          if (!token) {
            throw new Error('No token in refresh response');
          }

          // Stocker le nouveau token
          storage.set(STORAGE_KEYS.AUTH_TOKEN, token);

          // Stocker l'heure d'expiration (optionnel)
          if (expiresIn) {
            const expirationTime = Date.now() + expiresIn;
            storage.set('token_expiration', expirationTime.toString());
          }

          // Mettre à jour le header de la requête originale
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }

          // Notifier tous les abonnés que le token est rafraîchi
          onTokenRefreshed(token);

          isRefreshing = false;

          // Réessayer la requête originale
          return client(originalRequest);
        } catch (refreshError) {
          isRefreshing = false;
          refreshSubscribers = [];

          // Déconnecter l'utilisateur en cas d'échec du refresh
          clearAuthAndRedirect();

          return Promise.reject(refreshError);
        }
      }

      // Transform error for consistent handling
      const apiError: ApiError = {
        message: getErrorMessage(error),
        code: error.code,
        status: error.response?.status,
        details: error.response?.data as unknown as Record<string, unknown> | undefined,
      };

      return Promise.reject(apiError);
    }
  );

  return client;
};

// ============================================
// AUTH HELPERS
// ============================================
const clearAuthAndRedirect = () => {
  // Nettoyer toutes les données d'authentification
  storage.remove(STORAGE_KEYS.AUTH_TOKEN);
  storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
  storage.remove(STORAGE_KEYS.USER);
  storage.remove('token_expiration');

  if (typeof window !== 'undefined') {
    // Dispatch un événement personnalisé pour notifier l'application
    window.dispatchEvent(new CustomEvent('auth:logout', { 
      detail: { reason: 'session_expired' } 
    }));
    
    // Rediriger vers la page de login avec un message
    window.location.href = '/login?session=expired';
  }
};

// ============================================
// ERROR MESSAGE HELPER
// ============================================
const getErrorMessage = (error: AxiosError<ApiError>): string => {
  if (!error.response) {
    return ERROR_MESSAGES.network;
  }

  const { status, data } = error.response;

  // Use server message if available
  if (data?.message) {
    return data.message;
  }

  // Fallback to status-based messages
  switch (status) {
    case 400:
      return ERROR_MESSAGES.validation;
    case 401:
      return ERROR_MESSAGES.unauthorized;
    case 403:
      return ERROR_MESSAGES.forbidden;
    case 404:
      return ERROR_MESSAGES.notFound;
    case 500:
    case 502:
    case 503:
      return ERROR_MESSAGES.serverError;
    default:
      return ERROR_MESSAGES.generic;
  }
};

// ============================================
// API CLIENT INSTANCE
// ============================================
export const apiClient = createApiClient();

// ============================================
// TYPED REQUEST HELPERS
// ============================================
export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    apiClient.get<T>(url, config),

  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    apiClient.post<T>(url, data, config),

  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    apiClient.put<T>(url, data, config),

  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    apiClient.patch<T>(url, data, config),

  delete: <T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> =>
    apiClient.delete<T>(url, config),
};

// ============================================
// FILE UPLOAD HELPERS
// ============================================
export const uploadFile = async <T>(
  url: string,
  file: File | Blob,
  fieldName: string = 'file',
  onProgress?: (progress: number) => void,
  additionalData?: Record<string, string>
): Promise<AxiosResponse<T>> => {
  const formData = new FormData();
  formData.append(fieldName, file);

  if (additionalData) {
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });
  }

  return apiClient.post<T>(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  });
};

export const uploadMultipleFiles = async <T>(
  url: string,
  files: File[],
  fieldName: string = 'files',
  onProgress?: (progress: number) => void
): Promise<AxiosResponse<T>> => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append(fieldName, file);
  });

  return apiClient.post<T>(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  });
};

// ============================================
// DOWNLOAD HELPER
// ============================================
export const downloadFile = async (
  url: string,
  filename: string
): Promise<void> => {
  const response = await apiClient.get(url, {
    responseType: 'blob',
  });

  const blob = new Blob([response.data]);
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(downloadUrl);
};

export default apiClient;
