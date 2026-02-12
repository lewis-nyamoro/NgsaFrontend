/**
 * @fileoverview Legacy Document Types
 * Ce fichier est conservé pour compatibilité mais ne devrait plus être utilisé
 * Architecture Feature-First : utiliser @/features/documents/types à la place
 * @deprecated Utiliser les types depuis @/features/documents/types
 */

// Réexport pour compatibilité - à supprimer progressivement
export type { 
  Document, 
  Team, 
  TeamsResponse, 
  TeamShareResponse 
} from '../features/documents/types';
