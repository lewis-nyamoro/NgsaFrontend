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
  idUser: number;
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
  pertinence: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  uploadBatchId: string;
  aiProcessingStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  deadLineValid: boolean;
  momentFort: boolean;
  deadLineAsDate: number;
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
  sharedWith: 'user' | 'team' | 'department';
  targetId: string;
  targetName: string;
  permission: SharePermission;
  sharedBy: User;
  sharedAt: string;
  expiresAt?: string;
  isActive: boolean;
}
