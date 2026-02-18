/**
 * @fileoverview API Endpoints Configuration
 * Centralized API endpoint definitions with type safety
 */

// ============================================
// BASE ENDPOINTS
// ============================================
const BASE = {
  auth: '/auth',
  users: '/users',
  documents: '/documents',
  mails: '/mails',
  tasks: '/actions',
  roadmaps: '/roadmaps',
  finances: '/finances',
  hr: '/hr',
  marketing: '/marketing',
  passwords: '/passwords',
  utilities: '/utilities',
  dashboard: '/dashboard',
  notifications: '/notifications',
  departments: '/departments',
} as const;

// ============================================
// API ENDPOINTS
// ============================================
export const API_ENDPOINTS = {
  // Authentication
  auth: {
    login: `${BASE.auth}/login`,
    logout: `${BASE.auth}/logout`,
    refresh: `${BASE.auth}/refresh-token`,
    register: `${BASE.auth}/register`,
    forgotPassword: `${BASE.auth}/forgot-password`,
    resetPassword: `${BASE.auth}/reset-password`,
    verifyEmail: `${BASE.auth}/verify-email`,
    me: `${BASE.auth}/me`,
  },

  // Users
  users: {
    list: BASE.users,
    byId: (id: string) => `${BASE.users}/${id}`,
    create: BASE.users,
    update: (id: string) => `${BASE.users}/${id}`,
    delete: (id: string) => `${BASE.users}/${id}`,
    profile: `${BASE.users}/profile`,
    avatar: `${BASE.users}/avatar`,
  },

  // Documents (GED)
  documents: {
    list: BASE.documents,
    byId: (id: string) => `${BASE.documents}/${id}`,
    upload: `${BASE.documents}/upload`,
    quickShare: `${BASE.documents}/direct-share`,
    uploadMulti: `${BASE.documents}/upload/multi`,
    download: (id: string) => `${BASE.documents}/${id}/download`,
    share: `${BASE.documents}/share`,
    shared: `${BASE.documents}/shared`, // Documents shared with current user
    shareLink: (id: string) => `${BASE.documents}/${id}/share/link`,
    shareWithUsers: (id: string) => `${BASE.documents}/${id}/share/users`,
    publicAccess: (shareId: string) => `${BASE.documents}/public/${shareId}`,
    permissions: (permissionId: string) => `${BASE.documents}/permissions/${permissionId}`,
    move: `${BASE.documents}/move`,
    copy: `${BASE.documents}/copy`,
    search: `${BASE.documents}/search`,
    recent: `${BASE.documents}/recent`,
    favorites: `${BASE.documents}/favorites`,
    trash: `${BASE.documents}/trash`,
    markAsSeen : (id: string) => `${BASE.documents}/${id}/mark-as-seen`,
    markAsRead : (id: string) => `${BASE.documents}/${id}/mark-as-read`,
    sharedByTeam: `${BASE.documents}/user/shared-by-teams`,
  },

  // Upload batch tracking
  uploads: {
    batchStatus: (batchId: string) => `/upload/batch/${batchId}/status`,
    batchDocuments: (batchId: string) => `/upload/batch/${batchId}/documents`,
    batchStream: (batchId: string) => `/upload/batch/${batchId}/stream`,
    history: () => `/upload/batch/history`,
  },

  // Mails/Courriers
  mails: {
    list: BASE.mails,
    byId: (id: string) => `${BASE.mails}/${id}`,
    update: (id: string) => `${BASE.mails}/${id}`,
    create: `${BASE.mails}/create`,
    incoming: `${BASE.mails}/incoming`,
    outgoing: `${BASE.mails}/outgoing`,
    internal: `${BASE.mails}/internal`,
    forward: (id: string) => `${BASE.mails}/${id}/forward`,
    reply: (id: string) => `${BASE.mails}/${id}/reply`,
    archive: (id: string) => `${BASE.mails}/${id}/archive`,
    markAsRead: ({id, isRead }: {id: string, isRead: boolean }) => `${BASE.mails}/${id}/update_read_status`,
  },

  // Tasks/Actions
  tasks: {
    list: BASE.tasks,
    byId: (id: string) => `${BASE.tasks}/${id}`,
    create: BASE.tasks,
    update: (id: string) => `${BASE.tasks}/${id}`,
    delete: (id: string) => `${BASE.tasks}/${id}`,
    assign: (id: string) => `${BASE.tasks}/${id}/assign`,
    complete: (id: string) => `${BASE.tasks}/${id}/complete`,
    comments: (id: string) => `${BASE.tasks}/${id}/comments`,
    attachments: (id: string) => `${BASE.tasks}/${id}/attachments`,
  },

  // Roadmaps
  roadmaps: {
    list: BASE.roadmaps,
    byId: (id: string) => `${BASE.roadmaps}/${id}`,
    import: `${BASE.roadmaps}/import`,
    export: (id: string) => `${BASE.roadmaps}/${id}/export`,
  },

  // Finances
  finances: {
    overview: BASE.finances,
    caisses: {
      list: `${BASE.finances}/caisses`,
      byId: (id: string) => `${BASE.finances}/caisses/${id}`,
      create: `${BASE.finances}/caisses`,
      update: (id: string) => `${BASE.finances}/caisses/${id}`,
      delete: (id: string) => `${BASE.finances}/caisses/${id}`,
    },
    mouvements: {
      list: `${BASE.finances}/movements`,
      byId: (id: string) => `${BASE.finances}/movements/${id}`,
      create: `${BASE.finances}/movements`,
      validate: (id: string) => `${BASE.finances}/movements/${id}/validate`,
      cancel: (id: string) => `${BASE.finances}/movements/${id}/cancel`,
    },
    reports: {
      daily: `${BASE.finances}/reports/daily`,
      monthly: `${BASE.finances}/reports/monthly`,
      yearly: `${BASE.finances}/reports/yearly`,
    },
  },

  // HR
  hr: {
    overview: BASE.hr,
    employees: {
      list: `${BASE.hr}/employees`,
      byId: (id: string) => `${BASE.hr}/employees/${id}`,
      create: `${BASE.hr}/employees`,
      update: (id: string) => `${BASE.hr}/employees/${id}`,
      delete: (id: string) => `${BASE.hr}/employees/${id}`,
      invite: `${BASE.hr}/employees/invite`,
    },
    recruitment: {
      list: `${BASE.hr}/recruitment`,
      byId: (id: string) => `${BASE.hr}/recruitment/${id}`,
      create: `${BASE.hr}/recruitment`,
    },
    leaves: {
      list: `${BASE.hr}/leaves`,
      byId: (id: string) => `${BASE.hr}/leaves/${id}`,
      request: `${BASE.hr}/leaves/request`,
      approve: (id: string) => `${BASE.hr}/leaves/${id}/approve`,
      reject: (id: string) => `${BASE.hr}/leaves/${id}/reject`,
    },
    points: {
      list: `${BASE.hr}/points`,
      byEmployee: (id: string) => `${BASE.hr}/points/employee/${id}`,
      award: `${BASE.hr}/points/award`,
    },
  },

  // Marketing
  marketing: {
    overview: BASE.marketing,
    campaigns: {
      list: `${BASE.marketing}/campaigns`,
      byId: (id: string) => `${BASE.marketing}/campaigns/${id}`,
      create: `${BASE.marketing}/campaigns`,
    },
    clients: {
      list: `${BASE.marketing}/clients`,
      byId: (id: string) => `${BASE.marketing}/clients/${id}`,
      create: `${BASE.marketing}/clients`,
    },
  },

  // Passwords
  passwords: {
    list: BASE.passwords,
    byId: (id: string) => `${BASE.passwords}/${id}`,
    create: BASE.passwords,
    update: (id: string) => `${BASE.passwords}/${id}`,
    delete: (id: string) => `${BASE.passwords}/${id}`,
    share: (id: string) => `${BASE.passwords}/${id}/share`,
  },

  // Utilities
  utilities: {
    overview: BASE.utilities,
    contacts: `${BASE.utilities}/contacts`,
    monitoring: `${BASE.utilities}/monitoring`,
    logs: `${BASE.utilities}/logs`,
  },

  // Dashboard
  dashboard: {
    overview: BASE.dashboard,
    stats: `${BASE.dashboard}/stats`,
    health: `${BASE.dashboard}/health`,
    activities: `${BASE.dashboard}/activities`,
    charts: `${BASE.dashboard}/charts`,
  },

  // Notifications
  notifications: {
    list: BASE.notifications,
    byId: (id: string) => `${BASE.notifications}/${id}`,
    markRead: `${BASE.notifications}/mark-read`,
    markAllRead: `${BASE.notifications}/mark-all-read`,
    settings: `${BASE.notifications}/settings`,
  },

  // Administration
  administration: {
    departments: {
      list: BASE.departments,
      byId: (id: string) => `${BASE.departments}/${id}`,
      create: BASE.departments,
      update: (id: string) => `${BASE.departments}/${id}`,
      delete: (id: string) => `${BASE.departments}/${id}`,
      default: `${BASE.departments}/default`,
      count: `${BASE.departments}/count`,
    },
    roles: {
      list: '/api/roles',
      byId: (id: string) => `/api/roles/${id}`,
      create: '/api/roles',
      update: (id: string) => `/api/roles/${id}`,
      delete: (id: string) => `/api/roles/${id}`,
      permissions: '/api/roles/permissions',
    },
    users: {
      list: '/api/admin/users',
      byId: (id: string) => `/api/admin/users/${id}`,
      create: '/api/admin/users',
      update: (id: string) => `/api/admin/users/${id}`,
      delete: (id: string) => `/api/admin/users/${id}`,
      activate: (id: string) => `/api/admin/users/${id}/activate`,
      deactivate: (id: string) => `/api/admin/users/${id}/deactivate`,
      resetPassword: (id: string) => `/api/admin/users/${id}/reset-password`,
    },
  },
} as const;

// Type helper for endpoint functions
export type EndpointFunction = (id: string) => string;
