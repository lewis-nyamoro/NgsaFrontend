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
  haute: { label: "haute", color: "#3385F0", bg: "#EAF3FD" },
  moyenne: { label: "moyenne", color: "#F68D2A", bg: "#FEEFE1" },
  basse: { label: "basse", color: "#099F69", bg: "#E6F5F0" },
  spam: { label: "spam", color: "#77878F", bg: "#F4F7F9" },
  received: { label: "received", color: "#77878F", bg: "#F4F7F9" },
  // Statuts de l'API mails
  "haute - PROBLÈME": {
    label: "haute - problème",
    color: "#D02241",
    bg: "#F9E2E6",
  },
  "moyenne - PROBLÈME": {
    label: "moyenne - problème",
    color: "#F68D2A",
    bg: "#FEEFE1",
  },
  "moyenne - OPPORTUNITÉ": {
    label: "moyenne - opportunité",
    color: "#099F69",
    bg: "#E6F5F0",
  },
  "haute - OPPORTUNITÉ": {
    label: "haute - opportunité",
    color: "#099F69",
    bg: "#E6F5F0",
  },
  "Non évaluable": { label: "non évaluable", color: "#77878F", bg: "#F4F7F9" },
  // Statuts existants pour compatibilité
  nouveau: { label: "nouveau", color: "#3385F0", bg: "#EAF3FD" },
  en_cours: { label: "en cours", color: "#F68D2A", bg: "#FEEFE1" },
  traite: { label: "traité", color: "#099F69", bg: "#E6F5F0" },
  archive: { label: "archivé", color: "#77878F", bg: "#F4F7F9" },
};

export const priorityConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  // Priorités principales
  "Haute": { label: "haute", color: "#D02241", bg: "#F9E2E6" },
  "Moyenne": { label: "moyenne", color: "#F68D2A", bg: "#FEEFE1" },
  "Basse": { label: "basse", color: "#099F69", bg: "#E6F5F0" },
  
  // Combinaisons avec contexte
  "Moyenne - OPPORTUNITÉ": {
    label: "moyenne - opportunité",
    color: "#099F69",
    bg: "#E6F5F0",
  },
  "Moyenne - PROBLÈME": {
    label: "moyenne - problème",
    color: "#F68D2A",
    bg: "#FEEFE1",
  },
  "Haute - OPPORTUNITÉ": {
    label: "haute - opportunité",
    color: "#099F69",
    bg: "#E6F5F0",
  },
  "Haute - PROBLÈME": {
    label: "haute - problème",
    color: "#D02241",
    bg: "#F9E2E6",
  },
  
  // Non évaluable
  "Non évaluable": { 
    label: "non évaluable", 
    color: "#77878F", 
    bg: "#F4F7F9" 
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
