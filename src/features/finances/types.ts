/**
 * @fileoverview Finances Types
 */

import { z } from 'zod';

// ============================================
// CAISSE TYPES
// ============================================

export type CaisseType = 'principale' | 'secondaire' | 'petite_caisse';
export type TransactionType = 'entree' | 'sortie' | 'transfert';
export type TransactionStatus = 'validee' | 'en_attente' | 'annulee';

export interface Caisse {
  id: string | number;
  nom: string;
  type: CaisseType;
  solde: number;
  devise: string;
  responsable: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  id: string | number;
  reference: string;
  type: TransactionType;
  montant: number;
  devise: string;
  description: string;
  caisseId: string | number;
  caisseName?: string;
  status: TransactionStatus;
  date: string;
  createdBy?: string;
  validatedBy?: string;
  categorie?: string;
}

// ============================================
// API RESPONSE
// ============================================

export interface CaissesResponse {
  success: boolean;
  data: Caisse[];
  message?: string;
}

export interface TransactionsResponse {
  success: boolean;
  data: Transaction[];
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

// ============================================
// SCHEMAS
// ============================================

export const CreateTransactionSchema = z.object({
  type: z.enum(['entree', 'sortie', 'transfert']),
  montant: z.number().positive('Le montant doit être positif'),
  description: z.string().min(1, 'La description est requise'),
  caisseId: z.string().or(z.number()),
  categorie: z.string().optional(),
});

export type CreateTransactionRequest = z.infer<typeof CreateTransactionSchema>;

// ============================================
// HELPERS
// ============================================

export const caisseTypeConfig: Record<CaisseType, { label: string; color: string }> = {
  principale: { label: 'Principale', color: '#8B3A2F' },
  secondaire: { label: 'Secondaire', color: '#B45309' },
  petite_caisse: { label: 'Petite caisse', color: '#6C7A86' },
};

export const transactionTypeConfig: Record<TransactionType, { label: string; color: string; sign: string }> = {
  entree: { label: 'Entrée', color: '#10B981', sign: '+' },
  sortie: { label: 'Sortie', color: '#EF4444', sign: '-' },
  transfert: { label: 'Transfert', color: '#8B3A2F', sign: '↔' },
};

export const transactionStatusConfig: Record<TransactionStatus, { label: string; color: string; bg: string }> = {
  validee: { label: 'Validée', color: '#10B981', bg: '#ECFDF5' },
  en_attente: { label: 'En attente', color: '#B45309', bg: '#FFF8EB' },
  annulee: { label: 'Annulée', color: '#EF4444', bg: '#FEF2F2' },
};

export const formatCurrency = (amount: number, devise: string = 'XAF'): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: devise,
    minimumFractionDigits: 0,
  }).format(amount);
};
