/**
 * @fileoverview Documents Types
 * Types pour la gestion des documents (GED)
 */

import { z } from "zod";
import { AuthUser } from "../auth/types";

// ============================================
// DOCUMENT TYPES
// ============================================

/**
 * @fileoverview Document Types
 * Types pour la gestion des documents et partages
 */

export interface Role {
  id: string;
  name: string;
  niveau: number;
}

export interface User {
  id: number;
  login: string;
  email: string;
  nom: string;
  telephone: string;
  status: string;
}

export interface Tenant {
  id: string;
  name: string;
  configuration: string;
}

export interface Company {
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
}

export interface Plan {
  id: string;
  name: string;
  planType: string;
  startDate: string;
  endDate: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
}

export interface Document {
  id: string;
  type: string;
  minRole: Role;
  category: string;
  deadLine: string;
  createdAt: string;
  updatedAt: string;
  isRoutine: boolean;
  isActive: boolean;
  createdBy: User;
  tenant: Tenant;
  company: Company;
  fileType: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  filePath: string;
  storedFileName: string;
  mimeType: string;
  plan: Plan;
  department: Department | null;
  message: string | null;
  errorMessage: string | null;
  success: boolean;
  sourceType: string;
  summary: string;
  pertinence: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  uploadBatchId: string;
  aiProcessingStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  deadLineValid: boolean;
  momentFort: boolean;
  deadLineAsDate: number; // Format timestamp
  // Propriétés supplémentaires pour le statut de lecture
  folderId?: string;
  tags?: string[];
  isFavorite?: boolean;
  isShared?: boolean;
  isNew?: boolean;
  isRead?: boolean;
  permissions?: SharePermission[];
  deadLineAsString?: string; // Format date string alternative
  isPublicForDepartment?: boolean;
  isPublicForAllDepartments?: boolean;                
}

export interface TeamShareResponse {
  documents: Document[];
  totalDocuments: number;
  success: boolean;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  projectId: string;
  projectName: string;
  leaderId: number;
  leaderName: string;
  departmentId: string;
  departmentName: string;
  memberCount: number;
  companyId: string;
  companyName: string;
  members?: User[];
  createdAt?: string;
  updatedAt?: string;
}

export interface TeamsResponse {
  content: Team[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  totalSize: number | null;
}

export interface SharePermission {
  canView: boolean;
  canDownload: boolean;
  canEdit: boolean;
  canShare: boolean;
  expiresAt?: string;
}

export interface DocumentShare {
  id: string;
  documentId: string;
  sharedWith: "user" | "team" | "department";
  targetId: string;
  targetName: string;
  permission: SharePermission;
  sharedBy: User;
  sharedAt: string;
  expiresAt?: string;
  isActive: boolean;
}

export interface DocumentPermission {
  id: string;
  userId: number;
  userName: string;
  userEmail: string;
  permissionLevel: "VIEW" | "EDIT" | "ADMIN";
  grantedAt: string;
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
export type DocumentsResponse =
  | Document[]
  | {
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
  sortBy?: "fileName" | "createdAt" | "fileSize" | "updatedAt";
  sortDirection?: "ASC" | "DESC";

  // Filters - Matching backend API
  fileName?: string; // Recherche par nom de fichier
  categories?: string[]; // Catégories (choix multiple)
  extensions?: string[]; // Extensions de fichier (choix multiple)
  year?: number; // Année de publication
  authorId?: string; // ID de l'auteur (personne qui a publié)
  companyId?: string; // ID de l'entreprise concernée
  roadmapIds?: string[]; // IDs des feuilles de route (choix multiple)
  tags?: string[]; // Tags (choix multiple)
  dateFrom?: string; // Date de début (ISO 8601, ex: "2024-01-01")
  dateTo?: string; // Date de fin (ISO 8601, ex: "2024-12-31")
  planId?: string; // ID du plan associé
  departmentId?: string;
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
  isPublicForDepartment: z.boolean().optional(),
  isPublicForAllDepartment: z.boolean().optional(),
  deadLine: z.date().optional(),
  planId: z.string().optional(),
  sourceType: z.string().optional(),
  useAI: z.boolean().optional(),
});

export type UploadDocumentRequest = z.infer<typeof UploadDocumentSchema>;

// ============================================
// QUICK SHARE DOCUMENT
// ============================================

export const QuickShareDocumentSchema = z.object({
  files: z.array(z.instanceof(File)),
  recipients: z.array(z.number()),
});

export type QuickShareDocumentRequest = z.infer<
  typeof QuickShareDocumentSchema
>;

// ============================================
// UPDATE DOCUMENT
// ============================================

export const UpdateDocumentSchema = z.object({
  category: z.string().optional(),
  momentFort: z.boolean().optional(),
  isRoutine: z.boolean().optional(),
  deadLine: z.string().optional(), // ISO date string
  summary: z.string().optional(),
  active: z.boolean().optional(),
  isPublicForDepartment: z.boolean().optional(),
  isPublicForAllDepartments: z.boolean().optional(),
});

export type UpdateDocumentRequest = z.infer<typeof UpdateDocumentSchema>;

export interface UpdateDocumentResponse {
  id: string;
  type: string;
  minRole: DocumentRoles;
  category: string;
  deadLine: string | null;
  createdAt: string;
  updatedAt: string;
  isRoutine: boolean;
  isActive: boolean;
  createdBy: {
    idUser: number;
    login: string;
    email: string;
    nom: string;
    telephone: string;
    status: string;
  };
  tenant: DocumentTenant;
  company: DocumentCompany;
  fileType: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  filePath: string;
  storedFileName: string;
  mimeType: string;
  plan: {
    id: string;
    name: string;
    planType: string;
    startDate: string;
    endDate: string;
  } | null;
  department: unknown | null;
  message: string | null;
  errorMessage: string | null;
  success: boolean;
  sourceType: string;
  summary: string | null;
  pertinence: string | null;
  uploadBatchId: string | null;
  aiProcessingStatus: string;
  deadLineAsDate: number | null;
  deadLineValid: boolean;
  momentFort: boolean;
  isPublicForDepartment: boolean;
  isPublicForAllDepartments: boolean;
}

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

// Response from quick share endpoint (matches API response)
export interface QuickShareDocumentResponse {
  createdCount: number;
  documentIds: string[];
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
export type DocumentPermissionLevel = "VIEW" | "EDIT" | "ADMIN";

export interface DocumentPermission {
  userId: number;
  userName: string;
  userEmail: string;
  permissionLevel: DocumentPermissionLevel;
  grantedAt: string;
}

export interface ShareWithUsersRequest {
  documentId: string;
  userIds: number[];
  permissionLevel: DocumentPermissionLevel;
  message?: string;
}

export interface ShareWithUsersResponse {
  success: boolean;
  notificationsSent: number;
  documentId: string;
  message: string;
  totalShared: number;
}

// Filtres communs pour les documents partagés (user-shared et team-shared)
export interface SharedDocumentsFilterParams {
  page?: number;
  size?: number;
  categories?: string[];
  fileName?: string;
  dateFrom?: string;
  dateTo?: string;
  planId?: string;
  extensions?: string[];
  year?: number;
  tags?: string[];
}

// Shared documents response
export interface SharedDocumentsResponse {
  count: number;
  documents: Document[];
  message: string;
  page: number;
  size: number;
  success: boolean;
  total: number;
  totalPages: number;
  unreadCountUserDocument: number;
  userId: string;
}

// ============================================
// DELETE DOCUMENTS
// ============================================

export interface DocumentDeleteResponse {
  success: boolean;
  message: string;
}

// ============================================
// DELETE PERMISSION
// ============================================

export interface DeletePermissionResponse {
  data: null;
  success: boolean;
  message: string;
}

// ============================================
// HELPERS
// ============================================

export const getFileIcon = (type: string): string => {
  if (type.includes("pdf")) return "📄";
  if (type.includes("image")) return "🖼️";
  if (type.includes("video")) return "🎥";
  if (type.includes("word") || type.includes("document")) return "📝";
  if (type.includes("excel") || type.includes("sheet")) return "📊";
  if (type.includes("powerpoint") || type.includes("presentation")) return "📽️";
  if (type.includes("zip") || type.includes("rar")) return "📦";
  return "📎";
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export interface StorageTypeItem {
  name: string;
  bytes: number;
  formatted: string;
  percent: number;
}

export interface StorageInfo {
  usedBytes: number;
  totalBytes: number;
  usedFormatted: string;
  totalFormatted: string;
  usagePercent: number;
  byType?: StorageTypeItem[];
}
