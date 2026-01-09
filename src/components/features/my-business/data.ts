import { ConfigurationStep, Employee, BusinessType, OnboardingProgress } from './types';

export const businessTypes: BusinessType[] = [
  { 
    value: 'sarl', 
    label: 'SARL', 
    description: 'Société à Responsabilité Limitée',
    minEmployees: ['DG', 'Comptable', 'Commercial']
  },
  { 
    value: 'sa', 
    label: 'SA', 
    description: 'Société Anonyme',
    minEmployees: ['DG', 'PCA', 'Comptable', 'Commercial', 'RH']
  },
  { 
    value: 'sas', 
    label: 'SAS', 
    description: 'Société par Actions Simplifiée',
    minEmployees: ['Président', 'Comptable', 'Commercial']
  },
  { 
    value: 'ei', 
    label: 'EI', 
    description: 'Entreprise Individuelle',
    minEmployees: ['Gérant']
  },
  { 
    value: 'auto', 
    label: 'Auto-entrepreneur', 
    description: 'Micro-entreprise',
    minEmployees: ['Gérant']
  },
  { 
    value: 'association', 
    label: 'Association', 
    description: 'Organisation à but non lucratif',
    minEmployees: ['Président', 'Secrétaire', 'Trésorier']
  },
];

export const configurationSteps: ConfigurationStep[] = [
  // Marketing
  { id: 'website', title: 'Site web', description: 'Connecter ou créer votre site web vitrine', category: 'marketing', status: 'pending', required: true, progress: 0, icon: 'Language' },
  { id: 'social', title: 'Réseaux sociaux', description: 'Connecter vos pages de réseaux sociaux', category: 'marketing', status: 'pending', required: false, progress: 0, icon: 'Share' },
  { id: 'google', title: 'Google Business', description: 'Configurer votre fiche Google Business', category: 'marketing', status: 'pending', required: false, progress: 0, icon: 'Business' },
  { id: 'catalog', title: 'Catalogue produits', description: 'Importer ou créer votre catalogue', category: 'marketing', status: 'pending', required: false, progress: 0, icon: 'Inventory' },
  
  // Finance
  { id: 'dohone', title: 'Compte Dohone', description: 'Valider votre compte de transit financier', category: 'finance', status: 'pending', required: true, progress: 0, icon: 'AccountBalance' },
  { id: 'banks', title: 'Comptes bancaires', description: 'Configurer vos comptes bancaires', category: 'finance', status: 'pending', required: true, progress: 0, icon: 'CreditCard' },
  { id: 'capital', title: 'Capital & Épargne', description: 'Définir le capital de fonctionnement et objectifs', category: 'finance', status: 'pending', required: true, progress: 0, icon: 'Savings' },
  { id: 'payment', title: 'API de paiement', description: 'Installer les API Dohone sur vos plateformes', category: 'finance', status: 'pending', required: false, progress: 0, icon: 'Payment' },
  
  // RH
  { id: 'employees', title: 'Équipe minimale', description: 'Créer les comptes employés essentiels', category: 'hr', status: 'pending', required: true, progress: 0, icon: 'People' },
  { id: 'procedures', title: 'Manuel de procédures', description: 'Générer les procédures et routines', category: 'hr', status: 'pending', required: true, progress: 0, icon: 'MenuBook' },
  { id: 'points', title: 'Système de points', description: 'Définir le système de points annuels', category: 'hr', status: 'pending', required: false, progress: 0, icon: 'EmojiEvents' },
  { id: 'apps', title: 'Applications mobiles', description: 'Installer les apps sur les téléphones', category: 'hr', status: 'pending', required: false, progress: 0, icon: 'PhoneAndroid' },
  
  // Legal
  { id: 'fiscal', title: 'Dossiers fiscaux', description: 'Vérifier les documents fiscaux', category: 'legal', status: 'pending', required: true, progress: 0, icon: 'Description' },
  { id: 'commissaire', title: 'Commissaire aux comptes', description: 'Configurer le contact CAC', category: 'legal', status: 'pending', required: false, progress: 0, icon: 'Gavel' },
  
  // Tech
  { id: 'platform', title: 'Plateforme privée', description: 'Connecter votre plateforme de vente', category: 'tech', status: 'pending', required: false, progress: 0, icon: 'Cloud' },
  { id: 'accounting', title: 'Logiciel comptable', description: 'Connecter votre logiciel de comptabilité', category: 'tech', status: 'pending', required: false, progress: 0, icon: 'Calculate' },
  { id: 'sso', title: 'Authentification SSO', description: 'Adapter les plateformes au SSO Nyamoro', category: 'tech', status: 'pending', required: false, progress: 0, icon: 'Security' },
  { id: 'totem', title: 'Totems géants', description: 'Commander et installer des totems', category: 'tech', status: 'pending', required: false, progress: 0, icon: 'Tv' },
];

export const defaultEmployeeRoles = [
  { role: 'DG', label: 'Directeur Général', department: 'Direction' },
  { role: 'PCA', label: 'Président du Conseil d\'Administration', department: 'Direction' },
  { role: 'Comptable', label: 'Responsable Comptable', department: 'Finance' },
  { role: 'Commercial', label: 'Responsable Commercial', department: 'Ventes' },
  { role: 'RH', label: 'Responsable RH', department: 'Ressources Humaines' },
  { role: 'Technique', label: 'Responsable Technique', department: 'IT' },
  { role: 'Projets', label: 'Responsable Projets', department: 'Opérations' },
  { role: 'Juridique', label: 'Responsable Juridique', department: 'Juridique' },
  { role: 'Marketing', label: 'Responsable Marketing', department: 'Marketing' },
  { role: 'Trésorerie', label: 'Responsable Trésorerie', department: 'Finance' },
  { role: 'Courrier', label: 'Responsable Courrier', department: 'Administration' },
  { role: 'Opérationnel', label: 'Agent Opérationnel', department: 'Opérations' },
];

export const sampleEmployees: Employee[] = [
  { id: '1', firstName: 'Jean', lastName: 'Kouassi', email: 'jean.k@entreprise.com', phone: '+225 07 00 00 01', role: 'DG', department: 'Direction', status: 'active', connectedAt: '2024-12-01' },
  { id: '2', firstName: 'Marie', lastName: 'Diallo', email: 'marie.d@entreprise.com', phone: '+225 07 00 00 02', role: 'Comptable', department: 'Finance', status: 'active', connectedAt: '2024-12-05' },
  { id: '3', firstName: 'Paul', lastName: 'Mensah', email: 'paul.m@entreprise.com', phone: '+225 07 00 00 03', role: 'Commercial', department: 'Ventes', status: 'pending', invitedAt: '2024-12-10' },
];

export const sampleProgress: OnboardingProgress = {
  overall: 35,
  marketing: 25,
  finance: 50,
  hr: 40,
  legal: 20,
  tech: 10,
};

export const aiCapabilities = [
  { icon: 'Campaign', title: 'Marketing Digital', description: 'Notoriété et présence en ligne automatisée' },
  { icon: 'TrendingUp', title: 'Prospection', description: 'Recherche de prospects, marchés et clients' },
  { icon: 'Support', title: 'Service Client', description: 'SAV et support client 24/7' },
  { icon: 'Handshake', title: 'Partenariats', description: 'Recherche de partenariats stratégiques' },
  { icon: 'People', title: 'Ressources Humaines', description: 'Recrutement et gestion RH complète' },
  { icon: 'Assignment', title: 'Gestion de Projets', description: 'Pilotage et respect des délais' },
  { icon: 'AccountBalance', title: 'Contrôle Financier', description: 'Détection d\'anomalies économiques' },
  { icon: 'Savings', title: 'Épargne & Stocks', description: 'Mise en épargne et contrôle des stocks' },
  { icon: 'Computer', title: 'Parc Informatique', description: 'Monitoring de votre infrastructure IT' },
  { icon: 'Folder', title: 'Archivage', description: 'Archivage numérique de documents' },
  { icon: 'Groups', title: 'Pilotage d\'Équipes', description: 'Assistance au management' },
  { icon: 'Gavel', title: 'Suivi Administratif', description: 'Conformité fiscale et administrative' },
];

export const communicationChannels = [
  { icon: 'Email', title: 'Emails Professionnels', description: 'Communication formelle et traçable' },
  { icon: 'WhatsApp', title: 'WhatsApp Business', description: 'Messagerie instantanée' },
  { icon: 'Tv', title: 'Totem Géant', description: 'Affichage en temps réel pour les équipes' },
  { icon: 'Dashboard', title: 'Dashboard Personnel', description: 'Tableau de bord personnalisé' },
];
