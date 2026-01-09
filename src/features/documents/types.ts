/**
 * @fileoverview Documents Types
 * Types pour la gestion des documents (GED)
 */

import { z } from 'zod';
import { AuthUser } from '../auth/types';

// ============================================
// DOCUMENT TYPES
// ============================================

export interface Document {
  id: string;
  type: string;
  minRole: DocumentRoles;
  category: string;
  deadLine: string;
  createdBy: Partial<AuthUser>;
  tenant: DocumentTenant;
  company: DocumentCompany;
  fileType: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  filePath: string;
  storedFileName: string;
  mimeType: string;
  sourceType: string;
  momentFort: boolean;
  deadLineAsDate: string;
  deadLineValid: boolean;
  createdAt: string;
  updatedAt: string;
  folderId?: string;
  tags?: string[];
  isFavorite?: boolean;
  isShared?: boolean;
  permissions?: string[];
}

export interface DocumentRoles {
    id: string;
    name: string;
    niveau: number;
}

export interface DocumentCreator {
    idUser: string;
    nom: string;
    login: string;
    email: string;
    telephone?: string;
    status: string;

}

export interface DocumentTenant {
    id: string;
    name: string;
    configuration: string;
}

export interface DocumentCompany {
    id: string;
    name: string;
    legalStructure: string;
    registrationNumber: string;
    fiscalNumber: string;
    address: string;
    contactInfo: string;
    capital: string;
    status: string;
    configuration: string;
    createdAt: string;
    updatedAt: string;
}

// ============================================
// API RESPONSE
// ============================================

// L'API peut renvoyer soit un tableau directement, soit un objet avec data
export type DocumentsResponse = Document[] | {
  content: Document[];
  page?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
  first?: boolean;
  last?: boolean;
  hasNext?: boolean;
  hasPrevious?: boolean;
};

// ============================================
// QUERY PARAMS
// ============================================

export interface DocumentsQueryParams {
  // Pagination
  page?: number;
  size?: number;
  
  // Sorting
  sortBy?: 'fileName' | 'createdAt' | 'fileSize' | 'updatedAt';
  sortDirection?: 'ASC' | 'DESC';
  
  // Filters - Matching backend API
  fileName?: string;           // Recherche par nom de fichier
  categories?: string[];       // Catégories (choix multiple)
  extensions?: string[];       // Extensions de fichier (choix multiple)
  year?: number;               // Année de publication
  authorId?: string;           // ID de l'auteur (personne qui a publié)
  companyId?: string;          // ID de l'entreprise concernée
  roadmapIds?: string[];       // IDs des feuilles de route (choix multiple)
  tags?: string[];             // Tags (choix multiple)
}

// Métadonnées de pagination
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// ============================================
// MUTATIONS
// ============================================

export const UploadDocumentSchema = z.object({
  file: z.instanceof(File),
  category: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isMomentFort: z.boolean().optional(),
  isRoutine: z.boolean().optional(),
  deadLine: z.date().optional(),
  planId: z.string().optional(),
  sourceType: z.string().optional(),
  useAI: z.boolean().optional(),
});

export type UploadDocumentRequest = z.infer<typeof UploadDocumentSchema>;

// Response from upload endpoint (matches API response)
export interface UploadDocumentResponse {
  id: string;
  type: string;
  category: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  filePath: string;
  storedFileName: string;
  mimeType: string;
  fileType: string;
  deadLine: string | null;
  createdAt: string;
  updatedAt: string | null;
  isRoutine: boolean;
  isActive: boolean;
  momentFort: boolean;
  sourceType: string;
  success: boolean;
  message: string | null;
  errorMessage: string | null;
  createdBy: {
    idUser: number;
    login: string;
    email: string;
    nom: string;
    telephone: string;
    status: string;
  };
  tenant: {
    id: string;
    name: string;
    configuration: unknown;
  };
  company: {
    id: string;
    name: string;
    legalStructure: string;
    registrationNumber: string;
    fiscalNumber: string;
    address: string;
    contactInfo: string;
    capital: number;
    status: string;
    configuration: string;
    createdAt: string;
    updatedAt: string;
  };
  plan: {
    id: string;
    name: string;
    planType: string;
    startDate: string;
    endDate: string;
  } | null;
  minRole: {
    id: string;
    name: string;
    niveau: number;
  };
}

// ============================================
// SHARE LINK
// ============================================

export interface CreateShareLinkRequest {
  expiresAt?: string | null; // ISO date string or null for no expiration
}

export interface ShareLinkResponse {
  success: boolean;
  publicUrl: string;
  shareId: string;
  documentId: string;
  documentName: string;
  expiresAt?: string | null;
}

// Share with users
export type SharePermission = 'VIEW' | 'EDIT' | 'ADMIN';

export interface ShareWithUsersRequest {
  documentId: string;
  users: Array<{
    userId: string;
    permission: SharePermission;
  }>;
}

export interface ShareWithUsersResponse {
  success: boolean;
  sharedWith: Array<{
    userId: string;
    userName: string;
    permission: SharePermission;
  }>;
}

// Shared documents response
export interface SharedDocumentsResponse {
  success: boolean;
  documents: Document[];
  count: number;
  message: string;
  userId: string;
}

// ============================================
// HELPERS
// ============================================

export const getFileIcon = (type: string): string => {
  if (type.includes('pdf')) return '📄';
  if (type.includes('image')) return '🖼️';
  if (type.includes('video')) return '🎥';
  if (type.includes('word') || type.includes('document')) return '📝';
  if (type.includes('excel') || type.includes('sheet')) return '📊';
  if (type.includes('powerpoint') || type.includes('presentation')) return '📽️';
  if (type.includes('zip') || type.includes('rar')) return '📦';
  return '📎';
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};
