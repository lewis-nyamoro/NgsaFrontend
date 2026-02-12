/**
 * @fileoverview Core Types Export
 * Point d'entrée pour les types communs et réutilisables
 * Architecture Feature-First : les types spécifiques sont dans leurs features
 */

// ============================================
// CORE ENTITIES (réutilisables across features)
// ============================================
export * from './entities';

// ============================================
// UI TYPES (composants réutilisables)
// ============================================
export * from './ui';

// ============================================
// COMMON STATUS (legacy)
// ============================================
export type CommonStatus = 'actif' | 'inactif' | 'pending' | 'approved' | 'rejected';
