/**
 * @fileoverview Document Share Service
 * Service pour la gestion du partage de documents (utilisateurs, équipes, départements)
 */

import { TeamShareResponse, TeamsResponse, Document, User, SharePermission } from '@/features/documents/types';
import { ShareConfig } from '@/types/share';
import { API_ENDPOINTS } from '@/core/api/endpoints';
import { api } from '@/core/api/client';


const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/NyamoroAI/api';

/**
 * Récupère les documents partagés avec une équipe
 */
export async function getTeamSharedDocuments(
  teamId: string,
  config: ShareConfig
): Promise<TeamShareResponse> {
  const response = await fetch(
    `${API_BASE_URL}/documents/share/teams/${teamId}?companyId=${config.companyId}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Erreur lors de la récupération des documents: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Réponse du partage avec équipes
 */
export interface ShareWithTeamsResponse {
  success: boolean;
  documentId: string;
  message: string;
  totalShared: number;
}

/**
 * Partage un document avec plusieurs équipes
 * Endpoint: POST /documents/share/teams
 */
export async function shareDocumentWithTeams(
  documentId: string,
  teamsIds: string[],
  config: ShareConfig,
  permissionLevel: string = 'VIEW',
  message?: string
): Promise<ShareWithTeamsResponse> {
  const response = await fetch(
    `${API_BASE_URL}/documents/share/teams`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        teamsIds: teamsIds,
        permissionLevel: permissionLevel,
        message: message || '',
        documentId: documentId,
        companyId: config.companyId,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Erreur de partage:', errorText);
    const error = new Error(`Erreur lors du partage: ${response.status} ${response.statusText}`) as any;
    error.status = response.status;
    error.response = { status: response.status, statusText: response.statusText };
    throw error;
  }

  return response.json();
}

/**
 * Partage un document avec une seule équipe (wrapper pour compatibilité)
 */
export async function shareDocumentWithTeam(
  documentId: string,
  teamId: string,
  config: ShareConfig,
  permission: string = 'VIEW'
): Promise<{ success: boolean; message: string }> {
  const result = await shareDocumentWithTeams(documentId, [teamId], config, permission);
  return {
    success: result.success,
    message: result.message,
  };
}

/**
 * Partage un document avec un utilisateur
 */
export async function shareDocumentWithUser(
  documentId: string,
  userId: string,
  config: ShareConfig,
  permissionLevel: string = 'VIEW',
  message?: string
): Promise<{ success: boolean; message: string }> {
  const response = await fetch(
    `${API_BASE_URL}/documents/share`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userIds: [parseInt(userId)],
        permissionLevel: permissionLevel,
        message: message || '',
        documentId: documentId,
      }),
    }
  );

  if (!response.ok) {
    const error = new Error(`Erreur lors du partage: ${response.statusText}`) as any;
    error.status = response.status;
    error.response = { status: response.status, statusText: response.statusText };
    throw error;
  }

  return response.json();
}

/**
 * Partage un document avec un département
 */
export async function shareDocumentWithDepartment(
  documentId: string,
  departmentId: string,
  config: ShareConfig
): Promise<{ success: boolean; message: string }> {
  const response = await fetch(
    `${API_BASE_URL}/documents/${documentId}/share/department/${departmentId}?companyId=${config.companyId}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    const error = new Error(`Erreur lors du partage: ${response.statusText}`) as any;
    error.status = response.status;
    error.response = { status: response.status, statusText: response.statusText };
    throw error;
  }

  return response.json();
}

/**
 * Retire le partage d'un document avec une équipe
 */
export async function unshareDocumentWithTeam(
  documentId: string,
  teamId: string,
  config: ShareConfig
): Promise<{ success: boolean; message: string }> {
  const response = await fetch(
    `${API_BASE_URL}/documents/${documentId}/unshare/team/${teamId}?companyId=${config.companyId}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    const error = new Error(`Erreur lors de la suppression du partage: ${response.statusText}`) as any;
    error.status = response.status;
    error.response = { status: response.status, statusText: response.statusText };
    throw error;
  }

  return response.json();
}

/**
 * Récupère la liste des équipes disponibles
 */
export async function getAvailableTeams(
  config: ShareConfig,
  page: number = 0,
  size: number = 20
): Promise<TeamsResponse> {
  const response = await fetch(
    `${API_BASE_URL}/teams?companyId=${config.companyId}&page=${page}&size=${size}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Erreur lors de la récupération des équipes: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Récupère la liste des utilisateurs disponibles
 */
export async function getAvailableUsers(config: ShareConfig): Promise<User[]> {
  const response = await fetch(
    `${API_BASE_URL}/users?companyId=${config.companyId}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
    }
  );  

  if (!response.ok) {
    throw new Error(`Erreur lors de la récupération des utilisateurs: ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * Document partagé avec info de l'équipe
 */
export interface TeamSharedDocument extends Document {
  sharedViaTeam?: {
    id: string;
    name: string;
  };
  sharedAt?: string;
  sharedBy?: {
    id: string;
    nom: string;
  };
}

/**
 * Réponse des documents reçus via les équipes de l'utilisateur
 */
export interface ReceivedByTeamResponse {
  total: number;
  size: number;
  documents: TeamSharedDocument[];
  success: boolean;
  count: number;
  totalPages: number;
  unreadCountTeamsDocument: number;
  page: number;
  userId: number;
}

/**
 * Récupère les documents partagés avec l'utilisateur via ses équipes
 * Endpoint: GET /documents/share/shared-by-teams
 */
export async function getDocumentsReceivedByTeams(
  config: ShareConfig,
  params?: { page?: number; size?: number }
): Promise<ReceivedByTeamResponse> {
  const response = await api.get<ReceivedByTeamResponse>(API_ENDPOINTS.documents.sharedByTeam, {
    params: {
      companyId: config.companyId,
      page: params?.page,
      size: params?.size,
    },
    headers: {
      Authorization: `Bearer ${config.token}`,
    },
  });

  return response.data;
}
