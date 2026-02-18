/**
 * @fileoverview Application-wide constants
 * Centralized constants for consistent usage across the application
 */

// ============================================
// APPLICATION CONFIG
// ============================================
export const APP_CONFIG = {
  name: 'NGSA',
  version: '1.0.0',
  description: 'Nyamoro Global Services Application',
  defaultLocale: 'fr-FR',
  defaultCurrency: 'XOF',
  defaultTimezone: 'Africa/Abidjan',
} as const;

// ============================================
// STORAGE KEYS
// ============================================
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'ngsa_auth_token',
  REFRESH_TOKEN: 'ngsa_refresh_token',
  USER: 'ngsa_user',
  TENANT: 'ngsa_tenant',
  THEME: 'ngsa_theme',
  SIDEBAR_STATE: 'ngsa_sidebar_state',
  LANGUAGE: 'ngsa_language',
} as const;

// ============================================
// API CONFIGURATION
// ============================================
export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/NyamoroAI/api',
  wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080',
  timeout: 60000, // 60 secondes pour éviter les timeouts sur les requêtes lentes
  retryAttempts: 3,
  retryDelay: 1000,
} as const;

// ============================================
// PAGINATION DEFAULTS
// ============================================
export const PAGINATION = {
  defaultPage: 1,
  defaultLimit: 10,
  limitOptions: [10, 25, 50, 100],
  maxLimit: 100,
} as const;

// ============================================
// DATE FORMATS
// ============================================
export const DATE_FORMATS = {
  display: 'DD/MM/YYYY',
  displayWithTime: 'DD/MM/YYYY HH:mm',
  api: 'YYYY-MM-DD',
  apiWithTime: 'YYYY-MM-DDTHH:mm:ss',
  relative: 'relative',
} as const;

// ============================================
// FILE UPLOAD
// ============================================
export const FILE_UPLOAD = {
  maxSize: 10 * 1024 * 1024, // 10MB
  maxFiles: 10,
  acceptedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  acceptedDocTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  acceptedSpreadsheetTypes: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
} as const;

// ============================================
// STATUS COLORS (Design System)
// ============================================
export const STATUS_COLORS = {
  success: '#10B981',
  warning: '#B45309',
  error: '#EF4444',
  info: '#8B3A2F',
  neutral: '#6C7A86',
  purple: '#B45309',
  cyan: '#6C7A86',
} as const;

// ============================================
// BREAKPOINTS
// ============================================
export const BREAKPOINTS = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
} as const;

// ============================================
// Z-INDEX LAYERS
// ============================================
export const Z_INDEX = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  toast: 1080,
} as const;

// ============================================
// ANIMATION DURATIONS
// ============================================
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// ============================================
// QUERY KEYS (React Query)
// ============================================
export const QUERY_KEYS = {
  // Auth
  user: ['user'],
  session: ['session'],
  
  // Users
  users: ['users'],
  
  // Dashboard
  dashboardStats: ['dashboard', 'stats'],
  dashboardHealth: ['dashboard', 'health'],
  
  // Documents — clés hiérarchiques pour invalidation ciblée
  documents: ['documents'],
  documentsList: ['documents', 'list'],
  documentsShared: ['documents', 'shared'],
  documentsTeamShared: ['documents', 'team-shared'],
  documentsRecent: ['documents', 'recent'],
  documentsFavorites: ['documents', 'favorites'],
  document: (id: string) => ['documents', id],
  
  // Courriers
  courriers: ['mails'],
  courrier: (id: string) => ['mails', id],
  
  // Tasks
  tasks: ['tasks'],
  task: (id: string) => ['tasks', id],
  
  // Employees
  employees: ['employees'],
  employee: (id: string) => ['employees', id],
  
  // Finances
  caisses: ['caisses'],
  caisse: (id: string) => ['caisses', id],
  mouvements: ['mouvements'],
  
  // Notifications
  notifications: ['notifications'],

  // departments 
  departments: ['departments'],
} as const;

// ============================================
// ROUTES
// ============================================
export const ROUTES = {
  // Public
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  
  // Protected
  dashboard: '/dashboard',

  // Administration
  user: '/administration/user',
  role: '/administration/role',
  department: '/administration/department',
  
  // GED
  documents: '/ged/documents',
  courriers: '/ged/courriers',
  archives: '/ged/archives',
  uploads: '/ged/uploads',
  uploadsDrafts: '/ged/uploads/drafts',
  
  // HR
  employees: '/hr/employees',
  recruitment: '/hr/recruitment',
  leaves: '/hr/leaves',
  points: '/hr/points',
  
  // Finances
  caisses: '/finances/caisses',
  mouvements: '/finances/mouvements',
  
  // Tasks
  tasks: '/tasks',
  
  // My Business
  myBusiness: '/my-business',
  
  // Settings
  settings: '/settings',
  profile: '/settings/profile',
} as const;

// ============================================
// ERROR MESSAGES
// ============================================
export const ERROR_MESSAGES = {
  generic: 'Une erreur est survenue. Veuillez réessayer.',
  network: 'Erreur de connexion. Vérifiez votre connexion internet.',
  unauthorized: 'Session expirée. Veuillez vous reconnecter.',
  forbidden: 'Vous n\'avez pas les permissions nécessaires.',
  notFound: 'Ressource non trouvée.',
  validation: 'Veuillez vérifier les informations saisies.',
  serverError: 'Erreur serveur. Veuillez réessayer plus tard.',
} as const;

// ============================================
// SUCCESS MESSAGES
// ============================================
export const SUCCESS_MESSAGES = {
  created: 'Élément créé avec succès.',
  updated: 'Élément mis à jour avec succès.',
  deleted: 'Élément supprimé avec succès.',
  saved: 'Modifications enregistrées.',
  sent: 'Envoyé avec succès.',
  copied: 'Copié dans le presse-papiers.',
} as const;
