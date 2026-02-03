// Configuration centralisée de l'application
export const config = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/NyamoroAI/api',
  wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080/NyamoroAI/api',
  appName: 'NGSA',
  appVersion: '1.0.0',
  tokenKey: 'ngsa_auth_token',
  refreshTokenKey: 'ngsa_refresh_token',
  userKey: 'ngsa_user',
  tenantKey: 'ngsa_tenant',
} as const;

export const apiEndpoints = {
  // Auth
  login: '/auth/login',
  logout: '/auth/logout',
  refresh: '/auth/refresh',
  register: '/auth/register',
  
  // Mails
  mailsCreate: '/mails/create',
  mailsIncoming: '/mails/incoming',
  mailsList: '/mails',
  mailsById: (id: string) => `/mails/${id}`,
  
  // Documents
  documentsUpload: '/documents/upload',
  documentsBatchUpload: '/documents/batch-upload',
  documentsUploadToFolder: '/documents/upload-to-folder',
  documentsList: '/documents',
  documentsById: (id: string) => `/documents/${id}`,
  documentsShare: '/documents/share',
  documentsQuickShare: '/documents/quick-share',
  
  // Actions/Tasks
  actions: '/actions',
  actionsById: (id: string) => `/actions/${id}`,
  
  // Feuilles de Route
  roadmaps: '/roadmaps',
  roadmapsImport: '/roadmaps/import',
  roadmapsById: (id: string) => `/roadmaps/${id}`,
  
  // Finances
  finances: '/finances',
  financesMovements: '/finances/movements',
  financesCaisses: '/finances/caisses',
  
  // RH
  hr: '/hr',
  hrEmployees: '/hr/employees',
  hrRecruitment: '/hr/recruitment',
  hrPoints: '/hr/points',
  
  // Marketing
  marketing: '/marketing',
  marketingCampaigns: '/marketing/campaigns',
  marketingClients: '/marketing/clients',
  
  // Passwords
  passwords: '/passwords',
  passwordsById: (id: string) => `/passwords/${id}`,
  
  // Utilities
  utilities: '/utilities',
  utilitiesContacts: '/utilities/contacts',
  utilitiesMonitoring: '/utilities/monitoring',
  
  // Dashboard
  dashboard: '/dashboard',
  dashboardStats: '/dashboard/stats',
  dashboardHealth: '/dashboard/health',
  
  // Notifications
  notifications: '/notifications',
  notificationsSubscribe: '/notifications/subscribe',
  notificationsUnread: '/notifications/unread',
  notificationsUnreadCount: '/notifications/unread/count',
  notificationsReadAll: '/notifications/read-all',
  notificationsCreate: '/notifications/create',
  notificationsById: (id: string) => `/notifications/${id}`,
  notificationsMarkRead: (id: string) => `/notifications/${id}/read`,
  notificationsByUser: (userId: string) => `/notifications/user/${userId}`,
} as const;
