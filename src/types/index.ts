// Shared Types

// Base entity with ID
export interface BaseEntity {
  id: number | string;
}

// Common status types
export type CommonStatus = 'actif' | 'inactif' | 'pending' | 'approved' | 'rejected';

// Employee types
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

// Task types
export interface Task extends BaseEntity {
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: { name: string; avatar?: string };
  dueDate?: string;
  progress?: number;
  tags?: string[];
}

// Document types
export interface Document extends BaseEntity {
  nom: string;
  type: 'folder' | 'pdf' | 'doc' | 'xls' | 'img' | 'other';
  taille?: string;
  modifie: string;
  proprietaire: string;
  partage: boolean;
  favori: boolean;
  chemin: string;
}

// Courrier types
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
}

// Caisse types
export interface Caisse extends BaseEntity {
  nom: string;
  type: 'principale' | 'secondaire' | 'projet';
  solde: number;
  devise: string;
  responsable: string;
  statut: 'actif' | 'inactif' | 'bloque';
  dernierMouvement: string;
}

// Mouvement types
export interface Mouvement extends BaseEntity {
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
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
  total: number;
}

// API Response
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  pagination?: PaginationParams;
}

// Filter types
export interface FilterOption {
  field: string;
  value: string | number | boolean;
  operator?: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'startsWith' | 'endsWith';
}

// Sort types
export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}
