// Fake Data pour le développement et les tests

export const fakeUser = {
  id: '1',
  email: 'admin@ngsa.com',
  firstName: 'John',
  lastName: 'Doe',
  role: 'ADMIN',
  avatar: null,
  tenantId: '1',
};

export const fakeTenant = {
  id: '1',
  name: 'NGSA Enterprise',
  logo: null,
  industry: 'Technology',
  size: 'MEDIUM',
  createdAt: new Date().toISOString(),
};

export const fakeAuthToken = 'fake-jwt-token-for-development';
export const fakeRefreshToken = 'fake-refresh-token-for-development';

export const fakeDashboardData = {
  dailyRevenue: '2,500,000 FCFA',
  activeTasks: 12,
  activeEmployees: 8,
  alerts: 3,
  pendingMails: 5,
  activeProjects: 4,
  roadmapsCount: 2,
};

export const fakeHealthScore = {
  score: 85,
  details: {
    financial: 90,
    operational: 85,
    hr: 80,
    compliance: 85,
  },
};

export const fakeDocuments = [
  {
    id: '1',
    name: 'Facture Client ABC',
    category: 'Factures',
    description: 'Facture du mois de novembre 2024',
    uploadedAt: '2024-11-15',
    size: '245 KB',
    aiAnalysis: 'Document validé - Montant: 1,500,000 FCFA',
  },
  {
    id: '2',
    name: 'Contrat Fournisseur XYZ',
    category: 'Contrats',
    description: 'Contrat de prestation de services',
    uploadedAt: '2024-11-10',
    size: '1.2 MB',
    aiAnalysis: 'Contrat valide - Durée: 12 mois',
  },
  {
    id: '3',
    name: 'Rapport Annuel 2023',
    category: 'Rapports',
    description: 'Rapport financier annuel',
    uploadedAt: '2024-01-20',
    size: '5.8 MB',
    aiAnalysis: 'Document analysé - CA: 50M FCFA',
  },
];

export const fakeTasks = [
  {
    id: '1',
    title: 'Préparer la présentation client',
    description: 'Créer les slides pour la réunion de demain',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    dueDate: '2024-12-15',
    assignedTo: 'John Doe',
  },
  {
    id: '2',
    title: 'Réviser le budget Q4',
    description: 'Analyser les dépenses du dernier trimestre',
    status: 'PENDING',
    priority: 'MEDIUM',
    dueDate: '2024-12-20',
    assignedTo: 'Jane Smith',
  },
  {
    id: '3',
    title: 'Mettre à jour la documentation',
    description: 'Documenter les nouvelles fonctionnalités',
    status: 'COMPLETED',
    priority: 'LOW',
    dueDate: '2024-12-10',
    assignedTo: 'John Doe',
  },
  {
    id: '4',
    title: 'Recruter un développeur',
    description: 'Publier l\'annonce et filtrer les CV',
    status: 'PENDING',
    priority: 'URGENT',
    dueDate: '2024-12-12',
    assignedTo: 'HR Team',
  },
];

export const fakeNotifications = [
  {
    id: '1',
    type: 'TASK',
    title: 'Nouvelle tâche assignée',
    message: 'Vous avez été assigné à "Préparer la présentation client"',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'MAIL',
    title: 'Nouveau courrier reçu',
    message: 'Un courrier important nécessite votre attention',
    read: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3',
    type: 'ALERT',
    title: 'Alerte budget',
    message: 'Le budget du projet X dépasse 80%',
    read: true,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const fakeMails = [
  {
    id: '1',
    subject: 'Demande de devis',
    sender: 'client@example.com',
    receivedAt: '2024-12-10',
    status: 'PENDING',
    priority: 'HIGH',
  },
  {
    id: '2',
    subject: 'Facture à régler',
    sender: 'fournisseur@example.com',
    receivedAt: '2024-12-09',
    status: 'PROCESSED',
    priority: 'MEDIUM',
  },
];

export const fakeEmployees = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@ngsa.com',
    role: 'ADMIN',
    department: 'Direction',
    points: 150,
  },
  {
    id: '2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@ngsa.com',
    role: 'MANAGER',
    department: 'Finance',
    points: 120,
  },
  {
    id: '3',
    firstName: 'Bob',
    lastName: 'Johnson',
    email: 'bob.johnson@ngsa.com',
    role: 'EMPLOYEE',
    department: 'IT',
    points: 95,
  },
];

export const fakeStats = {
  totalRevenue: '50,000,000 FCFA',
  monthlyRevenue: '4,200,000 FCFA',
  totalEmployees: 8,
  activeProjects: 4,
  completedTasks: 45,
  pendingTasks: 12,
};

// Fonction helper pour simuler un délai réseau
export const simulateNetworkDelay = (ms: number = 500) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Fonction pour simuler une réponse API
export const mockApiResponse = async <T>(data: T, delay: number = 500): Promise<T> => {
  await simulateNetworkDelay(delay);
  return data;
};
