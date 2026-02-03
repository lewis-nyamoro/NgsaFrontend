/**
 * Types pour le système de gestion des dossiers (Folders)
 * Basé sur la documentation API v1.0
 */

// =============================================================================
// TYPES DE BASE
// =============================================================================

export interface SimpleParent {
  id: string;
  name: string;
  path: string;
}

export interface SimpleDepartment {
  id: string;
  name: string;
  code: string;
}

export interface SimpleTenant {
  id: string;
  name: string;
}

export interface SimpleCompany {
  id: string;
  name: string;
}

export interface SimpleUser {
  id: number;
  name: string;
  email: string;
}

export interface SimpleRole {
  id: string;
  name: string;
  niveau: number;
}

// =============================================================================
// FOLDER (DOSSIER)
// =============================================================================

export interface Folder {
  id: string;
  name: string;
  description: string | null;
  path: string;
  parent: SimpleParent | null;
  department: SimpleDepartment | null;
  tenant: SimpleTenant;
  company: SimpleCompany;
  createdBy: SimpleUser;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

/**
 * Folder avec enfants pour l'arborescence
 */
export interface FolderTreeNode extends Folder {
  children: FolderTreeNode[];
}

// =============================================================================
// DOCUMENT-FOLDER RELATION
// =============================================================================

export interface DocumentFolderRelation {
  documentId: string;
  folderId: string;
  addedAt: string;
}

// =============================================================================
// REQUÊTES API
// =============================================================================

/**
 * Payload pour créer un dossier
 */
export interface CreateFolderRequest {
  name: string;
  description?: string;
  parentId?: string;
  departmentId?: string;
}

/**
 * Payload pour mettre à jour un dossier
 */
export interface UpdateFolderRequest {
  name?: string;
  description?: string;
  departmentId?: string;
}

/**
 * Payload pour ajouter un document à un dossier
 */
export interface AddDocumentToFolderRequest {
  documentId: string;
  folderId: string;
}

/**
 * Payload pour retirer un document d'un dossier
 */
export interface RemoveDocumentFromFolderRequest {
  documentId: string;
  folderId: string;
}

// =============================================================================
// RÉPONSES API
// =============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error?: string;
}

export type FolderResponse = ApiResponse<Folder>;
export type FoldersResponse = ApiResponse<Folder[]>;
export type DocumentFolderResponse = ApiResponse<DocumentFolderRelation>;
export type DocumentsInFolderResponse = ApiResponse<any[]>; // Type Document à définir selon votre structure

// =============================================================================
// UTILITAIRES
// =============================================================================

/**
 * Options pour le tri des dossiers
 */
export type FolderSortBy = "name" | "createdAt" | "updatedAt";
export type SortDirection = "ASC" | "DESC";

export interface FolderSortOptions {
  sortBy: FolderSortBy;
  direction: SortDirection;
}

/**
 * État de navigation dans les dossiers
 */
export interface FolderNavigationState {
  currentFolderId: string | null;
  currentFolder: Folder | null;
  breadcrumbs: Folder[];
  isLoading: boolean;
}
