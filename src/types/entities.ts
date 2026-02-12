/**
 * @fileoverview Core Entity Types
 * Types centralisés pour les entités principales de l'application
 */

// ============================================
// BASE ENTITIES
// ============================================

export interface BaseEntity {
  id: string | number;
}

export interface Timestamps {
  createdAt: string;
  updatedAt: string;
}

// ============================================
// USER ENTITIES
// ============================================

export interface User extends BaseEntity {
  id: number;
  login: string;
  email: string;
  nom: string;
  telephone: string;
  status: string;
}

export interface AuthUser extends Omit<User, 'id'>, Timestamps {
  id: string;
  token?: string;
  refreshToken?: string;
  role?: string;
  permissions?: string[];
}

export interface ApiUser {
  id: number;
  login: string;
  email: string;
  nom: string;
  telephone: string;
  status: string;
  role?: string;
  permissions?: string[];
}

export interface SimpleUser {
  id: string;
  nom: string;
  email?: string;
  avatar?: string;
}

// ============================================
// ROLE ENTITIES
// ============================================

export interface Role extends BaseEntity {
  id: string;
  name: string;
  niveau: number;
}

export interface SimpleRole {
  id: string;
  name: string;
  niveau: number;
}

// ============================================
// TENANT ENTITIES
// ============================================

export interface Tenant extends BaseEntity {
  id: string;
  name: string;
  configuration: string;
}

export interface SimpleTenant {
  id: string;
  name: string;
  configuration: string;
}

// ============================================
// COMPANY ENTITIES
// ============================================

export interface Company extends BaseEntity {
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

export interface SimpleCompany {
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
}

// ============================================
// DEPARTMENT ENTITIES
// ============================================

export interface Department extends BaseEntity {
  id: string;
  name: string;
  description?: string;
}

export interface SimpleDepartment {
  id: string;
  name: string;
  description?: string;
}

// ============================================
// PLAN ENTITIES
// ============================================

export interface Plan extends BaseEntity {
  id: string;
  name: string;
  planType: string;
  startDate: string;
  endDate: string;
}

// ============================================
// TEAM ENTITIES
// ============================================

export interface Team extends BaseEntity {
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

// ============================================
// EMPLOYEE ENTITIES
// ============================================

export interface Employee extends BaseEntity {
  nom: string;
  prenom: string;
  poste: string;
  departement: string;
  email: string;
  telephone: string;
  dateEmbauche: string;
  statut: 'actif' | 'conge' | 'mission' | 'inactif';
  avatar?: string;
}

// ============================================
// TASK ENTITIES
// ============================================

export interface Task extends BaseEntity {
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: { name: string; avatar?: string };
  dueDate?: string;
  progress?: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  createdBy?: string;
}

export interface TaskAssignee {
  id: string;
  name: string;
  avatar?: string;
}

// ============================================
// COURRIER ENTITIES
// ============================================

export interface Courrier extends BaseEntity {
  reference: string;
  objet: string;
  expediteur: string;
  destinataire: string;
  date: string;
  type: 'entrant' | 'sortant' | 'interne';
  statut: 'nouveau' | 'en_cours' | 'traite' | 'archive';
  priorite: 'normale' | 'urgente' | 'confidentiel';
  pieces?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CourrierFichier {
  id: string;
  nom: string;
  url: string;
  taille: number;
  type: string;
}

export interface CourrierHistorique {
  id: string;
  action: string;
  date: string;
  utilisateur: string;
  commentaire?: string;
}

// ============================================
// FINANCE ENTITIES
// ============================================

export interface Caisse extends BaseEntity {
  nom: string;
  type: 'principale' | 'secondaire' | 'projet';
  solde: number;
  devise: string;
  responsable: string;
  statut: 'actif' | 'inactif' | 'bloque';
  dernierMouvement: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction extends BaseEntity {
  reference: string;
  date: string;
  type: 'entree' | 'sortie' | 'transfert';
  montant: number;
  devise: string;
  caisse: string;
  description: string;
  categorie: string;
  statut: 'valide' | 'en_attente' | 'annule';
  creePar: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// FOLDER ENTITIES
// ============================================

export interface Folder extends BaseEntity {
  name: string;
  description?: string;
  parentId?: string;
  companyId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  documentCount?: number;
  path?: string;
  level?: number;
  children?: Folder[];
}

export interface FolderTreeNode extends Folder {
  children: FolderTreeNode[];
  isExpanded?: boolean;
}

export interface DocumentFolderRelation {
  documentId: string;
  folderId: string;
  addedAt: string;
  addedBy: string;
}
