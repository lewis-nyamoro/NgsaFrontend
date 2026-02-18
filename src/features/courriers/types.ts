import { string } from "zod";

// Courrier Types - Basé sur la structure de l'API /NyamoroAI/api/mails
export interface Courrier {
  id: string;
  sender: string;
  subject: string;
  summary: string;
  pertinance: string;
  content: string;
  status: string;
  physicalLocation?: string;
  nextAction?: string;
  createdDate?: string;
  isRead?: boolean; // Ajout du champ isRead
  // Champs additionnels pour compatibilité avec l'UI existante
  reference?: string;
  objet?: string;
  expediteur?: string;
  destinataire?: string;
  type?: 'entrant' | 'sortant';
  statut?: string;
  date?: string;
  dateCreation?: string;
  priorite?: 'normale' | 'urgente';
  service?: string;
  contenu?: string;
  fichiers?: CourrierFichier[];
  historique?: CourrierHistorique[];
  starred?: boolean;
  receiver?: receiver;
}

export interface CourrierFichier {
  nom: string;
  type: string;
  taille: string;
}

export interface CourrierHistorique {
  action: string;
  date: string;
  utilisateur: string;
}

export interface CourrierFormData {
  objet: string;
  expediteur: string;
  destinataire: string;
  service: string;
  priorite: "normale" | "urgente";
  contenu: string;
}

export const initialCourrierForm: CourrierFormData = {
  objet: "",
  expediteur: "",
  destinataire: "",
  service: "",
  priorite: "normale",
  contenu: "",
};

export interface receiver  {
  login: string,
  email: string,
  nom: string,
  telephone: string,
  status: string,
};

export interface markAsReadResponse {
  success: string,
  message: string,
}

export interface markAsReasRequest {
  id: string,
  isRead: boolean,
}
// ============================================
// CONFIG HELPERS - Adaptés pour l'API mails
// ============================================

export const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  haute: { label: "haute", color: "#8B3A2F", bg: "#FBF0EE" },
  moyenne: { label: "moyenne", color: "#B45309", bg: "#FFF8EB" },
  basse: { label: "basse", color: "#10B981", bg: "#ECFDF5" },
  spam: { label: "spam", color: "#6C7A86", bg: "#F8F9FA" },
  received: { label: "received", color: "#6C7A86", bg: "#F8F9FA" },
  // Statuts de l'API mails
  "haute - PROBLÈME": {
    label: "haute - problème",
    color: "#EF4444",
    bg: "#FEF2F2",
  },
  "moyenne - PROBLÈME": {
    label: "moyenne - problème",
    color: "#B45309",
    bg: "#FFF8EB",
  },
  "moyenne - OPPORTUNITÉ": {
    label: "moyenne - opportunité",
    color: "#10B981",
    bg: "#ECFDF5",
  },
  "haute - OPPORTUNITÉ": {
    label: "haute - opportunité",
    color: "#10B981",
    bg: "#ECFDF5",
  },
  "Non évaluable": { label: "non évaluable", color: "#6C7A86", bg: "#F8F9FA" },
  // Statuts existants pour compatibilité
  nouveau: { label: "nouveau", color: "#8B3A2F", bg: "#FBF0EE" },
  en_cours: { label: "en cours", color: "#B45309", bg: "#FFF8EB" },
  traite: { label: "traité", color: "#10B981", bg: "#ECFDF5" },
  archive: { label: "archivé", color: "#6C7A86", bg: "#F8F9FA" },
};

export const priorityConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  // Priorités principales
  "Haute": { label: "haute", color: "#EF4444", bg: "#FEF2F2" },
  "Moyenne": { label: "moyenne", color: "#B45309", bg: "#FFF8EB" },
  "Basse": { label: "basse", color: "#10B981", bg: "#ECFDF5" },
  
  // Combinaisons avec contexte
  "Moyenne - OPPORTUNITÉ": {
    label: "moyenne - opportunité",
    color: "#10B981",
    bg: "#ECFDF5",
  },
  "Moyenne - PROBLÈME": {
    label: "moyenne - problème",
    color: "#B45309",
    bg: "#FFF8EB",
  },
  "Haute - OPPORTUNITÉ": {
    label: "haute - opportunité",
    color: "#10B981",
    bg: "#ECFDF5",
  },
  "Haute - PROBLÈME": {
    label: "haute - problème",
    color: "#EF4444",
    bg: "#FEF2F2",
  },
  
  // Non évaluable
  "Non évaluable": { 
    label: "non évaluable", 
    color: "#6C7A86", 
    bg: "#F8F9FA" 
  },
};

// Mapping des pertinance vers les statuts existants
export const mapPertinanceToStatut = (pertinance: string): string => {
  if (pertinance.includes("PROBLÈME")) return "nouveau";
  if (pertinance.includes("OPPORTUNITÉ")) return "en_cours";
  if (pertinance === "Basse") return "traite";
  return "nouveau";
};

// Mapping des status de l'API vers les priorités
export const mapStatusToPriorite = (
  status: string,
  pertinance?: string
): "normale" | "urgente" => {
  if (status === "haute" || pertinance?.includes("PROBLÈME")) return "urgente";
  return "normale";
};

// Pagination pour l'API mails
export interface CourriersPaginationMeta {
  totalSize: number;
  page: number;
  size: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  totalElements: number;
  first: boolean;
  last: boolean;
}

export interface CourriersResponse {
  content: Courrier[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface CourriersQueryParams {
  page?: number;
  size?: number;
  sort?: string;
  status?: string;
  pertinance?: string;
  sender?: string;
}
