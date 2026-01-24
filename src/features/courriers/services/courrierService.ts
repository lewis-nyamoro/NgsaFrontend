import { api } from "@/core/api";
import { API_ENDPOINTS } from "@/core/api/endpoints";
import {
  Courrier,
  CourriersResponse,
  CourriersQueryParams,
  markAsReadResponse,
  markAsReasRequest,
} from "../types";
import { markAsRead } from "@/store/slices/notificationsSlice";

const COURRIERS_BASE_URL = "/mails";

export const courrierService = {
  /**
   * Récupérer la liste des courriers depuis l'API /NyamoroAI/api/mails
   */
  getCourriers: async (
    params?: CourriersQueryParams
  ): Promise<CourriersResponse> => {
    const response = await api.get<CourriersResponse>(
      API_ENDPOINTS.mails.list,
      { params }
    );
    return response.data;
  },

  /**
   * Récupérer un courrier par son ID
   */
  getCourrierById: async (id: string): Promise<Courrier> => {
    const response = await api.get<Courrier>(API_ENDPOINTS.mails.byId(id));
    return response.data;
  },

  /**
   * Mark mails as read
   */
  markAsRead: async (
    id: string,
    isRead: boolean
  ): Promise<markAsReadResponse> => {
    const response = await api.put<markAsReadResponse>(
      `${COURRIERS_BASE_URL}/${id}/update_read_status?isRead=${isRead}`,
    );
    return response.data;
  },

  /**
   * Mettre à jour le statut d'un courrier
   
  updateCourrierStatus: async (id: string, status: string): Promise<Courrier> => {
const response = await api.POST<Courrier>(
      API_ENDPOINTS.mails.(id)
    );    return response.data;
  },

  /**
   * Marquer un courrier comme traité
   
  markAsProcessed: async (id: string): Promise<Courrier> => {
    const response = await api.patch(`${COURRIERS_BASE_URL}/${id}/process`);
    return response.data;
  },
*/
  /**
   * Archiver un courrier
  
  archiveCourrier: async (id: string): Promise<Courrier> => {
    const response = await api.patch(`${COURRIERS_BASE_URL}/${id}/archive`);
    return response.data;
  },
 */
  /**
   * Supprimer un courrier
   
  deleteCourrier: async (id: string): Promise<void> => {
    await api.delete(`${COURRIERS_BASE_URL}/${id}`);
  },
*/
  /**
   * Transférer un courrier
   
  transferCourrier: async (id: string, destination: string, comment?: string): Promise<Courrier> => {
    const response = await api.post(`${COURRIERS_BASE_URL}/${id}/transfer`, {
      destination,
      comment,
    });
    return response.data;
  },
*/
  /**
   * Répondre à un courrier
   
  replyToCourrier: async (id: string, content: string): Promise<Courrier> => {
    const response = await api.post(`${COURRIERS_BASE_URL}/${id}/reply`, {
      content,
    });
    return response.data;
  },
*/
  /**
   * Ajouter un commentaire ou une note à un courrier
   
  addNote: async (id: string, note: string): Promise<Courrier> => {
    const response = await api.post(`${COURRIERS_BASE_URL}/${id}/notes`, {
      note,
    });
    return response.data;
  },
*/
  /**
   * Marquer/retirer le favori

  toggleFavorite: async (id: string): Promise<Courrier> => {
    const response = await api.patch(`${COURRIERS_BASE_URL}/${id}/favorite`);
    return response.data;
  },
*/
  /**
   * Rechercher des courriers
  
  searchCourriers: async (query: string, params?: CourriersQueryParams): Promise<CourriersResponse> => {
    const searchParams = {
      ...params,
      search: query,
    };
    const response = await api.get(`${COURRIERS_BASE_URL}/search`, { params: searchParams });
    return response.data;
  },

  /**
   * Récupérer les statistiques des courriers
   
  getCourriersStats: async (): Promise<{
    total: number;
    nouveaux: number;
    enCours: number;
    traites: number;
    archives: number;
    problems: number;
    opportunities: number;
  }> => {
    const response = await api.get(`${COURRIERS_BASE_URL}/stats`);
    return response.data;
  },

  /**
   * Récupérer les courriers récents
   
  getRecentCourriers: async (limit: number = 5): Promise<Courrier[]> => {
    const response = await api.get(`${COURRIERS_BASE_URL}/recent`, {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Récupérer les courriers par priorité
   
  getCourriersByPriority: async (priority: string): Promise<Courrier[]> => {
    const response = await api.get(`${COURRIERS_BASE_URL}/priority/${priority}`);
    return response.data;
  },

  /**
   * Récupérer les courriers par statut
   
  getCourriersByStatus: async (status: string): Promise<Courrier[]> => {
    const response = await api.get(`${COURRIERS_BASE_URL}/status/${status}`);
    return response.data;
  },*/
};
