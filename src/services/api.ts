import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { config, apiEndpoints } from '@/lib/config';

// Créer l'instance Axios
const api: AxiosInstance = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur de requête pour ajouter le token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('ngsa_auth_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Gestion de l'erreur 401 (token expiré)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        if (typeof window !== 'undefined') {
          const refreshToken = localStorage.getItem('ngsa_refresh_token');
          
          if (refreshToken) {
            // Appel pour rafraîchir le token
            const response = await axios.post(
              `${config.apiBaseUrl}${apiEndpoints.refresh}`,
              { refreshToken }
            );

            const { token, refreshToken: newRefreshToken } = response.data;

            // Sauvegarder les nouveaux tokens
            localStorage.setItem('ngsa_auth_token', token);
            if (newRefreshToken) {
              localStorage.setItem('ngsa_refresh_token', newRefreshToken);
            }

            // Réessayer la requête originale avec le nouveau token
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        // Si le refresh échoue, déconnecter l'utilisateur
        if (typeof window !== 'undefined') {
          localStorage.removeItem('ngsa_auth_token');
          localStorage.removeItem('ngsa_refresh_token');
          localStorage.removeItem('ngsa_user');
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    // Gestion des autres erreurs
    if (error.response?.status === 500) {
      console.error('Erreur serveur:', error.response.data);
    }

    return Promise.reject(error);
  }
);

export default api;

// Helper pour les uploads de fichiers
export const createFormData = (data: Record<string, any>): FormData => {
  const formData = new FormData();
  
  Object.keys(data).forEach((key) => {
    const value = data[key];
    
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (item instanceof File || item instanceof Blob) {
          formData.append(`${key}[${index}]`, item);
        } else {
          formData.append(`${key}[${index}]`, JSON.stringify(item));
        }
      });
    } else if (typeof value === 'object' && value !== null) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });
  
  return formData;
};

// Helper pour les uploads avec progress
export const uploadWithProgress = (
  url: string,
  data: FormData,
  onProgress?: (progress: number) => void
) => {
  return api.post(url, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  });
};
