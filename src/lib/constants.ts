// Constantes de l'application
export const DRAWER_WIDTH = {
  full: 280,
  collapsed: 80,
} as const;

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  EMPLOYEE: 'EMPLOYEE',
  GUEST: 'GUEST',
} as const;

export const HABILITATION_LEVELS = {
  LEVEL_1: 'LEVEL_1',
  LEVEL_2: 'LEVEL_2',
  LEVEL_3: 'LEVEL_3',
  LEVEL_4: 'LEVEL_4',
} as const;

export const DOCUMENT_CATEGORIES = [
  'Courriers',
  'Factures',
  'Contrats',
  'RH',
  'Juridique',
  'Fiscal',
  'Administratif',
  'Autre',
] as const;

export const TASK_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export const NOTIFICATION_TYPES = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  SUCCESS: 'SUCCESS',
} as const;

export const RELANCE_CHANNELS = {
  EMAIL: 'EMAIL',
  WHATSAPP: 'WHATSAPP',
  SMS: 'SMS',
  CALL: 'CALL',
} as const;
