/**
 * Service API pour la gestion des dossiers (Folders)
 * Base URL: http://localhost:8080/NyamoroAI
 */

import api from '@/core/api/client';
import {
  Folder,
  FolderResponse,
  FoldersResponse,
  CreateFolderRequest,
  UpdateFolderRequest,
  DocumentFolderResponse,
  AddDocumentToFolderRequest,
  RemoveDocumentFromFolderRequest,
  DocumentsInFolderResponse,
} from '@/types/folder';

const BASE_URL = '/folders';
const DOCUMENT_FOLDER_URL = '/document-folders';

// =============================================================================
// GESTION DES DOSSIERS
// =============================================================================

/**
 * Crée un nouveau dossier
 * POST /api/folders
 */
export const createFolder = async (data: CreateFolderRequest): Promise<FolderResponse> => {
  const response = await api.post<FolderResponse>(BASE_URL, data);
  return response.data;
};

/**
 * Récupère tous les dossiers accessibles
 * GET /api/folders
 */
export const getAllFolders = async (): Promise<FoldersResponse> => {
  const response = await api.get<FoldersResponse>(BASE_URL);
  return response.data;
};

/**
 * Récupère un dossier par son ID
 * GET /api/folders/{folderId}
 */
export const getFolderById = async (folderId: string): Promise<FolderResponse> => {
  const response = await api.get<FolderResponse>(`${BASE_URL}/${folderId}`);
  return response.data;
};

/**
 * Met à jour un dossier existant
 * PUT /api/folders/{folderId}
 */
export const updateFolder = async (
  folderId: string,
  data: UpdateFolderRequest
): Promise<FolderResponse> => {
  const response = await api.put<FolderResponse>(`${BASE_URL}/${folderId}`, data);
  return response.data;
};

/**
 * Supprime un dossier (soft delete)
 * DELETE /api/folders/{folderId}
 */
export const deleteFolder = async (folderId: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete(`${BASE_URL}/${folderId}`);
  return response.data;
};

/**
 * Récupère les sous-dossiers directs d'un dossier parent
 * GET /api/folders/{folderId}/children
 */
export const getChildFolders = async (folderId: string): Promise<FoldersResponse> => {
  const response = await api.get<FoldersResponse>(`${BASE_URL}/${folderId}/children`);
  return response.data;
};

// =============================================================================
// RELATIONS DOCUMENT-DOSSIER
// =============================================================================

/**
 * Ajoute un document à un dossier
 * POST /api/document-folders/add
 */
export const addDocumentToFolder = async (
  data: AddDocumentToFolderRequest
): Promise<DocumentFolderResponse> => {
  const response = await api.post<DocumentFolderResponse>(`${DOCUMENT_FOLDER_URL}/add`, data);
  return response.data;
};

/**
 * Retire un document d'un dossier
 * DELETE /api/document-folders/remove
 */
export const removeDocumentFromFolder = async (
  data: RemoveDocumentFromFolderRequest
): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete(`${DOCUMENT_FOLDER_URL}/remove`, { data });
  return response.data;
};

/**
 * Récupère tous les documents d'un dossier
 * GET /api/document-folders/folder/{folderId}/documents
 */
export const getDocumentsByFolder = async (folderId: string): Promise<DocumentsInFolderResponse> => {
  const response = await api.get<DocumentsInFolderResponse>(
    `${DOCUMENT_FOLDER_URL}/folder/${folderId}/documents`
  );
  return response.data;
};

/**
 * Récupère tous les dossiers contenant un document
 * GET /api/document-folders/document/{documentId}/folders
 */
export const getFoldersByDocument = async (documentId: string): Promise<FoldersResponse> => {
  const response = await api.get<FoldersResponse>(
    `${DOCUMENT_FOLDER_URL}/document/${documentId}/folders`
  );
  return response.data;
};

// =============================================================================
// UTILITAIRES
// =============================================================================

/**
 * Construit une arborescence de dossiers à partir d'une liste plate
 */
export const buildFolderTree = (folders: Folder[]): Folder[] => {
  const map: Record<string, any> = {};
  const roots: any[] = [];

  // Créer une map de tous les dossiers avec un tableau children
  folders.forEach((folder) => {
    map[folder.id] = { ...folder, children: [] };
  });

  // Construire l'arborescence
  folders.forEach((folder) => {
    if (folder.parent) {
      // Si le dossier a un parent, l'ajouter aux enfants du parent
      if (map[folder.parent.id]) {
        map[folder.parent.id].children.push(map[folder.id]);
      }
    } else {
      // Sinon, c'est un dossier racine
      roots.push(map[folder.id]);
    }
  });

  return roots;
};

/**
 * Récupère le chemin complet (breadcrumb) d'un dossier
 */
export const getFolderBreadcrumbs = async (folderId: string): Promise<Folder[]> => {
  const breadcrumbs: Folder[] = [];
  let currentFolderId: string | null = folderId;

  while (currentFolderId) {
    const response = await getFolderById(currentFolderId);
    const folder = response.data;
    breadcrumbs.unshift(folder); // Ajouter au début

    currentFolderId = folder.parent?.id || null;
  }

  return breadcrumbs;
};

/**
 * Trie les dossiers par nom, date de création ou modification
 */
export const sortFolders = (
  folders: Folder[],
  sortBy: 'name' | 'createdAt' | 'updatedAt' = 'name',
  direction: 'ASC' | 'DESC' = 'ASC'
): Folder[] => {
  return [...folders].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case 'updatedAt':
        comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        break;
    }

    return direction === 'ASC' ? comparison : -comparison;
  });
};

/**
 * Filtre les dossiers par nom (recherche)
 */
export const filterFoldersByName = (folders: Folder[], searchQuery: string): Folder[] => {
  if (!searchQuery.trim()) return folders;

  const query = searchQuery.toLowerCase();
  return folders.filter((folder) => folder.name.toLowerCase().includes(query));
};

/**
 * Récupère tous les dossiers racines (sans parent)
 */
export const getRootFolders = (folders: Folder[]): Folder[] => {
  return folders.filter((folder) => !folder.parent);
};

/**
 * Compte le nombre de sous-dossiers d'un dossier
 */
export const countSubFolders = (folders: Folder[], parentId: string): number => {
  return folders.filter((folder) => folder.parent?.id === parentId).length;
};

export default {
  createFolder,
  getAllFolders,
  getFolderById,
  updateFolder,
  deleteFolder,
  getChildFolders,
  addDocumentToFolder,
  removeDocumentFromFolder,
  getDocumentsByFolder,
  getFoldersByDocument,
  buildFolderTree,
  getFolderBreadcrumbs,
  sortFolders,
  filterFoldersByName,
  getRootFolders,
  countSubFolders,
};
