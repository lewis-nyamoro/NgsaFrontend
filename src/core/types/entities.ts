/**
 * @fileoverview Domain Entity Types
 * Type definitions for business domain entities
 */

import { z } from 'zod';
import { BaseEntitySchema, PrioritySchema } from './common';

// ============================================
// EMPLOYEE
// ============================================

export const EmployeeStatusSchema = z.enum(['actif', 'conge', 'mission', 'inactif', 'suspendu']);
export type EmployeeStatus = z.infer<typeof EmployeeStatusSchema>;

export const EmployeeSchema = BaseEntitySchema.extend({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  position: z.string().min(1, 'Le poste est requis'),
  department: z.string().min(1, 'Le département est requis'),
  hireDate: z.string(),
  status: EmployeeStatusSchema.default('actif'),
  avatar: z.string().url().optional(),
  managerId: z.string().optional(),
  salary: z.number().positive().optional(),
  address: z.string().optional(),
});

export type Employee = z.infer<typeof EmployeeSchema>;

export const EmployeeCreateSchema = EmployeeSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type EmployeeCreate = z.infer<typeof EmployeeCreateSchema>;

export const EmployeeUpdateSchema = EmployeeCreateSchema.partial();
export type EmployeeUpdate = z.infer<typeof EmployeeUpdateSchema>;

// ============================================
// TASK
// ============================================

export const TaskStatusSchema = z.enum(['todo', 'in_progress', 'review', 'done', 'cancelled']);
export type TaskStatus = z.infer<typeof TaskStatusSchema>;

export const TaskAssigneeSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatar: z.string().optional(),
});

export const TaskSchema = BaseEntitySchema.extend({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional(),
  status: TaskStatusSchema.default('todo'),
  priority: PrioritySchema.default('medium'),
  assignee: TaskAssigneeSchema.optional(),
  dueDate: z.string().optional(),
  startDate: z.string().optional(),
  completedAt: z.string().optional(),
  progress: z.number().min(0).max(100).default(0),
  tags: z.array(z.string()).default([]),
  parentId: z.string().optional(),
  projectId: z.string().optional(),
  estimatedHours: z.number().positive().optional(),
  actualHours: z.number().nonnegative().optional(),
});

export type Task = z.infer<typeof TaskSchema>;

export const TaskCreateSchema = TaskSchema.omit({ id: true, createdAt: true, updatedAt: true, completedAt: true });
export type TaskCreate = z.infer<typeof TaskCreateSchema>;

export const TaskUpdateSchema = TaskCreateSchema.partial();
export type TaskUpdate = z.infer<typeof TaskUpdateSchema>;

// ============================================
// DOCUMENT
// ============================================

export const DocumentTypeSchema = z.enum(['folder', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'img', 'video', 'audio', 'archive', 'other']);
export type DocumentType = z.infer<typeof DocumentTypeSchema>;

export const DocumentSchema = BaseEntitySchema.extend({
  name: z.string().min(1, 'Le nom est requis'),
  type: DocumentTypeSchema,
  size: z.number().nonnegative().optional(),
  sizeFormatted: z.string().optional(),
  mimeType: z.string().optional(),
  path: z.string(),
  parentId: z.string().nullable().optional(),
  ownerId: z.string(),
  ownerName: z.string().optional(),
  isShared: z.boolean().default(false),
  isFavorite: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  downloadUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  modifiedAt: z.string(),
  modifiedBy: z.string().optional(),
});

export type Document = z.infer<typeof DocumentSchema>;

export const DocumentCreateSchema = z.object({
  name: z.string().min(1),
  parentId: z.string().nullable().optional(),
  type: DocumentTypeSchema.optional(),
});

export type DocumentCreate = z.infer<typeof DocumentCreateSchema>;

// ============================================
// COURRIER (Mail)
// ============================================

export const CourrierTypeSchema = z.enum(['entrant', 'sortant', 'interne']);
export type CourrierType = z.infer<typeof CourrierTypeSchema>;

export const CourrierStatusSchema = z.enum(['nouveau', 'en_cours', 'traite', 'archive', 'urgent']);
export type CourrierStatus = z.infer<typeof CourrierStatusSchema>;

export const CourrierPrioritySchema = z.enum(['normale', 'urgente', 'confidentiel']);
export type CourrierPriority = z.infer<typeof CourrierPrioritySchema>;

export const CourrierSchema = BaseEntitySchema.extend({
  reference: z.string(),
  subject: z.string().min(1, 'L\'objet est requis'),
  sender: z.string().min(1, 'L\'expéditeur est requis'),
  recipient: z.string().min(1, 'Le destinataire est requis'),
  date: z.string(),
  type: CourrierTypeSchema,
  status: CourrierStatusSchema.default('nouveau'),
  priority: CourrierPrioritySchema.default('normale'),
  attachmentsCount: z.number().nonnegative().default(0),
  content: z.string().optional(),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
  processedAt: z.string().optional(),
  processedBy: z.string().optional(),
});

export type Courrier = z.infer<typeof CourrierSchema>;

export const CourrierCreateSchema = CourrierSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true, 
  reference: true,
  processedAt: true,
  processedBy: true,
});
export type CourrierCreate = z.infer<typeof CourrierCreateSchema>;

// ============================================
// CAISSE (Cash Register)
// ============================================

export const CaisseTypeSchema = z.enum(['principale', 'secondaire', 'projet', 'epargne']);
export type CaisseType = z.infer<typeof CaisseTypeSchema>;

export const CaisseStatusSchema = z.enum(['actif', 'inactif', 'bloque', 'cloture']);
export type CaisseStatus = z.infer<typeof CaisseStatusSchema>;

export const CaisseSchema = BaseEntitySchema.extend({
  name: z.string().min(1, 'Le nom est requis'),
  type: CaisseTypeSchema,
  balance: z.number().default(0),
  currency: z.string().default('XOF'),
  managerId: z.string(),
  managerName: z.string().optional(),
  status: CaisseStatusSchema.default('actif'),
  lastMovementAt: z.string().optional(),
  description: z.string().optional(),
  minBalance: z.number().optional(),
  maxBalance: z.number().optional(),
});

export type Caisse = z.infer<typeof CaisseSchema>;

export const CaisseCreateSchema = CaisseSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  balance: true,
  lastMovementAt: true,
});
export type CaisseCreate = z.infer<typeof CaisseCreateSchema>;

// ============================================
// MOUVEMENT (Transaction)
// ============================================

export const MouvementTypeSchema = z.enum(['entree', 'sortie', 'transfert']);
export type MouvementType = z.infer<typeof MouvementTypeSchema>;

export const MouvementStatusSchema = z.enum(['valide', 'en_attente', 'annule', 'rejete']);
export type MouvementStatus = z.infer<typeof MouvementStatusSchema>;

export const MouvementSchema = BaseEntitySchema.extend({
  reference: z.string(),
  date: z.string(),
  type: MouvementTypeSchema,
  amount: z.number().positive('Le montant doit être positif'),
  currency: z.string().default('XOF'),
  caisseId: z.string(),
  caisseName: z.string().optional(),
  targetCaisseId: z.string().optional(), // For transfers
  description: z.string().min(1, 'La description est requise'),
  category: z.string(),
  status: MouvementStatusSchema.default('en_attente'),
  createdById: z.string(),
  createdByName: z.string().optional(),
  validatedById: z.string().optional(),
  validatedByName: z.string().optional(),
  validatedAt: z.string().optional(),
  attachments: z.array(z.string()).default([]),
});

export type Mouvement = z.infer<typeof MouvementSchema>;

export const MouvementCreateSchema = MouvementSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  reference: true,
  status: true,
  validatedById: true,
  validatedByName: true,
  validatedAt: true,
});
export type MouvementCreate = z.infer<typeof MouvementCreateSchema>;

// ============================================
// NOTIFICATION
// ============================================

export const AppNotificationSchema = BaseEntitySchema.extend({
  type: z.enum(['info', 'success', 'warning', 'error', 'task', 'document', 'courrier', 'finance']),
  title: z.string(),
  message: z.string(),
  read: z.boolean().default(false),
  link: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type AppNotification = z.infer<typeof AppNotificationSchema>;
