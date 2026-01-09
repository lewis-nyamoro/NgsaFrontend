import { Courrier } from './types';

export const courriersData: Courrier[] = [
  { 
    id: 1, 
    reference: 'CE-2024-0156', 
    objet: 'Demande de partenariat commercial', 
    expediteur: 'Société ABC', 
    destinataire: 'Direction Générale', 
    type: 'entrant', 
    statut: 'nouveau', 
    date: '10 Déc 2024', 
    priorite: 'urgente', 
    starred: true, 
    hasAttachment: true,
    service: 'Direction Générale',
    contenu: 'Madame, Monsieur,\n\nNous avons l\'honneur de vous soumettre notre proposition de partenariat commercial pour l\'année 2025.',
    fichiers: [
      { nom: 'Proposition_partenariat.pdf', type: 'pdf', taille: '2.4 MB' },
      { nom: 'Catalogue_2025.pdf', type: 'pdf', taille: '5.1 MB' },
    ],
    historique: [
      { action: 'Réception', date: '10 Déc 2024 09:15', utilisateur: 'Système' },
      { action: 'Assigné à Direction Générale', date: '10 Déc 2024 09:30', utilisateur: 'Marie Kouassi' },
    ]
  },
  { 
    id: 2, 
    reference: 'CS-2024-0089', 
    objet: 'Réponse appel d\'offres N°2024-45', 
    expediteur: 'Service Commercial', 
    destinataire: 'Ministère des Finances', 
    type: 'sortant', 
    statut: 'en_cours', 
    date: '09 Déc 2024', 
    priorite: 'urgente', 
    hasAttachment: true,
    service: 'Service Commercial',
    contenu: 'Suite à votre appel d\'offres référencé N°2024-45, nous avons l\'honneur de vous transmettre notre offre technique et financière.',
    fichiers: [
      { nom: 'Offre_technique.pdf', type: 'pdf', taille: '3.2 MB' },
      { nom: 'Offre_financiere.xlsx', type: 'excel', taille: '156 KB' },
    ],
  },
  { id: 3, reference: 'CE-2024-0155', objet: 'Convocation assemblée générale', expediteur: 'Chambre de Commerce', destinataire: 'Direction Générale', type: 'entrant', statut: 'traite', date: '08 Déc 2024', priorite: 'normale', service: 'Direction Générale' },
  { id: 4, reference: 'CS-2024-0088', objet: 'Notification de livraison', expediteur: 'Service Logistique', destinataire: 'Client XYZ', type: 'sortant', statut: 'traite', date: '07 Déc 2024', priorite: 'normale', starred: true, service: 'Logistique' },
  { id: 5, reference: 'CE-2024-0154', objet: 'Facture proforma N°FP-2024-789', expediteur: 'Fournisseur Delta', destinataire: 'Service Achats', type: 'entrant', statut: 'nouveau', date: '06 Déc 2024', priorite: 'normale', hasAttachment: true, service: 'Achats', fichiers: [{ nom: 'Facture_proforma.pdf', type: 'pdf', taille: '245 KB' }] },
  { id: 6, reference: 'CS-2024-0087', objet: 'Demande de congés collectifs', expediteur: 'Service RH', destinataire: 'Direction Générale', type: 'sortant', statut: 'archive', date: '05 Déc 2024', priorite: 'normale', service: 'RH' },
];

export const servicesOptions = [
  { value: 'Direction Générale', label: 'Direction Générale' },
  { value: 'Service Commercial', label: 'Service Commercial' },
  { value: 'Service Achats', label: 'Service Achats' },
  { value: 'Service RH', label: 'Service RH' },
  { value: 'Service Logistique', label: 'Service Logistique' },
  { value: 'Service Comptabilité', label: 'Service Comptabilité' },
  { value: 'Service IT', label: 'Service IT' },
];

export const prioriteOptions = [
  { value: 'normale', label: 'Normale' },
  { value: 'urgente', label: 'Urgente' },
];

export const typeOptions = [
  { value: 'entrant', label: 'Entrant' },
  { value: 'sortant', label: 'Sortant' },
];

export const statutOptions = [
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'traite', label: 'Traité' },
  { value: 'archive', label: 'Archivé' },
];
