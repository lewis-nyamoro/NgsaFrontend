/**
 * @fileoverview Hook pour gérer les documents "nouveaux" (non vus)
 * 
 * Fonctionnalités:
 * - Détecte les nouveaux documents partagés via notifications SSE
 * - Stocke les IDs des documents non vus dans localStorage
 * - Marque comme "vu" lors de la consultation (changement de page/tab)
 * - Compte les nouveaux documents par catégorie (mes docs, partagés avec moi, équipe)
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useNotifications } from '@/lib/notifications/NotificationContext';
import { Document } from '../types';

// ============================================
// TYPES
// ============================================

interface NewDocumentsState {
  /** Map des documents non vus avec leurs métadonnées */
  unseenDocs: Map<string, UnseenDocMetadata>;
  /** Timestamp de la dernière consultation */
  lastViewedAt: number;
}

interface NewDocumentsCounts {
  /** Nombre total de nouveaux documents */
  total: number;
  /** Nouveaux dans "Mes documents" */
  myDocuments: number;
  /** Nouveaux dans "Partagés avec moi" (partagés directement avec l'utilisateur) */
  sharedWithMe: number;
  /** Nouveaux dans "Documents d'équipe" (partagés avec l'équipe) */
  teamDocuments: number;
}

/** Type de partage détecté depuis la notification */
type ShareType = 'direct' | 'team' | 'unknown';

/** Métadonnées d'un document non vu */
interface UnseenDocMetadata {
  /** ID du document */
  docId: string;
  /** Type de partage */
  shareType: ShareType;
  /** Timestamp de détection */
  detectedAt: number;
}

// ============================================
// CONSTANTES
// ============================================

const STORAGE_KEY = 'ged_new_documents';
const VIEWED_DOCS_KEY = 'ged_viewed_documents';

// ============================================
// HELPERS
// ============================================

/** Charge l'état depuis localStorage */
function loadState(): NewDocumentsState {
  if (typeof window === 'undefined') {
    return { unseenDocs: new Map(), lastViewedAt: Date.now() };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { unseenDocs: new Map(), lastViewedAt: Date.now() };
    }

    const parsed = JSON.parse(stored);
    const unseenDocs = new Map<string, UnseenDocMetadata>();
    
    // Convertir le tableau en Map
    if (Array.isArray(parsed.unseenDocs)) {
      parsed.unseenDocs.forEach((meta: UnseenDocMetadata) => {
        unseenDocs.set(meta.docId, meta);
      });
    }
    // Compatibilité avec l'ancien format (unseenDocIds)
    else if (Array.isArray(parsed.unseenDocIds)) {
      parsed.unseenDocIds.forEach((docId: string) => {
        unseenDocs.set(docId, {
          docId,
          shareType: 'unknown',
          detectedAt: parsed.lastViewedAt || Date.now(),
        });
      });
    }

    return {
      unseenDocs,
      lastViewedAt: parsed.lastViewedAt || Date.now(),
    };
  } catch (error) {
    console.error('[useNewDocuments] Erreur chargement state:', error);
    return { unseenDocs: new Map(), lastViewedAt: Date.now() };
  }
}

/** Sauvegarde l'état dans localStorage */
function saveState(state: NewDocumentsState): void {
  if (typeof window === 'undefined') return;

  try {
    const toStore = {
      unseenDocs: Array.from(state.unseenDocs.values()),
      lastViewedAt: state.lastViewedAt,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch (error) {
    console.error('[useNewDocuments] Erreur sauvegarde state:', error);
  }
}

/** Charge les documents déjà vus */
function loadViewedDocs(): Set<string> {
  if (typeof window === 'undefined') return new Set();

  try {
    const stored = localStorage.getItem(VIEWED_DOCS_KEY);
    if (!stored) return new Set();
    return new Set(JSON.parse(stored));
  } catch (error) {
    console.error('[useNewDocuments] Erreur chargement viewed docs:', error);
    return new Set();
  }
}

/** Sauvegarde les documents vus */
function saveViewedDocs(viewedDocs: Set<string>): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(VIEWED_DOCS_KEY, JSON.stringify(Array.from(viewedDocs)));
  } catch (error) {
    console.error('[useNewDocuments] Erreur sauvegarde viewed docs:', error);
  }
}

// ============================================
// HOOK
// ============================================

export function useNewDocuments(currentUserId?: string) {
  const [state, setState] = useState<NewDocumentsState>(loadState);
  const [viewedDocs, setViewedDocs] = useState<Set<string>>(loadViewedDocs);
  const { notifications } = useNotifications();

  // Synchroniser avec localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    saveViewedDocs(viewedDocs);
  }, [viewedDocs]);

  // Écouter les notifications de nouveaux documents partagés
  useEffect(() => {
    const newDocNotifications = notifications.filter(
      (notif) =>
        notif.category === 'document_share' &&
        !notif.read &&
        notif.data &&
        typeof notif.data === 'object' &&
        'documentId' in notif.data
    );

    if (newDocNotifications.length > 0) {
      setState((prev) => {
        const newUnseenDocs = new Map(prev.unseenDocs);
        
        newDocNotifications.forEach((notif) => {
          const data = notif.data as any;
          const docId = data?.documentId;
          
          if (docId && typeof docId === 'string' && !viewedDocs.has(docId)) {
            // Déterminer le type de partage
            let shareType: ShareType = 'unknown';
            
            // Si sharedToTeamId est présent, c'est un partage d'équipe
            if (data?.sharedToTeamId) {
              shareType = 'team';
            }
            // Sinon, c'est un partage direct avec l'utilisateur
            else if (data?.sharedById || data?.sharedBy) {
              shareType = 'direct';
            }
            
            newUnseenDocs.set(docId, {
              docId,
              shareType,
              detectedAt: Date.now(),
            });
          }
        });

        return {
          ...prev,
          unseenDocs: newUnseenDocs,
        };
      });
    }
  }, [notifications, viewedDocs]);

  // Vérifier si un document est nouveau
  const isDocumentNew = useCallback(
    (docId: string): boolean => {
      return state.unseenDocs.has(docId) && !viewedDocs.has(docId);
    },
    [state.unseenDocs, viewedDocs]
  );

  // Marquer un document comme vu
  const markDocumentAsSeen = useCallback((docId: string) => {
    setState((prev) => {
      const newUnseenDocs = new Map(prev.unseenDocs);
      newUnseenDocs.delete(docId);
      return {
        ...prev,
        unseenDocs: newUnseenDocs,
      };
    });

    setViewedDocs((prev) => {
      const newViewed = new Set(prev);
      newViewed.add(docId);
      return newViewed;
    });
  }, []);

  // Marquer plusieurs documents comme vus
  const markDocumentsAsSeen = useCallback((docIds: string[]) => {
    setState((prev) => {
      const newUnseenDocs = new Map(prev.unseenDocs);
      docIds.forEach((id) => newUnseenDocs.delete(id));
      return {
        ...prev,
        unseenDocs: newUnseenDocs,
      };
    });

    setViewedDocs((prev) => {
      const newViewed = new Set(prev);
      docIds.forEach((id) => newViewed.add(id));
      return newViewed;
    });
  }, []);

  // Marquer tous les documents visibles comme vus (lors du changement de page/tab)
  const markCurrentViewAsSeen = useCallback((visibleDocIds: string[]) => {
    markDocumentsAsSeen(visibleDocIds);
  }, [markDocumentsAsSeen]);

  // Compter les nouveaux documents par catégorie
  const getNewDocumentsCounts = useCallback(
    (documents: Document[]): NewDocumentsCounts => {
      let total = 0;
      let myDocuments = 0;
      let sharedWithMe = 0;
      let teamDocuments = 0;

      documents.forEach((doc) => {
        if (isDocumentNew(doc.id)) {
          total++;

          const creatorId = (doc.createdBy as any)?.idUser?.toString();
          const metadata = state.unseenDocs.get(doc.id);
          
          // Mes documents (créés par moi)
          if (currentUserId && creatorId === currentUserId) {
            myDocuments++;
          }
          // Utiliser le shareType de la notification pour catégoriser
          else if (metadata?.shareType === 'direct') {
            sharedWithMe++;
          }
          else if (metadata?.shareType === 'team') {
            teamDocuments++;
          }
          // Fallback sur l'ancienne logique si pas de metadata
          else if (doc.isShared && currentUserId && creatorId !== currentUserId) {
            sharedWithMe++;
          }
          else if (doc.isShared) {
            teamDocuments++;
          }
        }
      });

      return { total, myDocuments, sharedWithMe, teamDocuments };
    },
    [isDocumentNew, currentUserId, state.unseenDocs]
  );

  // Réinitialiser tous les nouveaux documents
  const resetNewDocuments = useCallback(() => {
    setState({
      unseenDocs: new Map(),
      lastViewedAt: Date.now(),
    });
  }, []);
  
  // Obtenir le compteur pour un type de partage spécifique
  const getCountByShareType = useCallback(
    (shareType: ShareType): number => {
      let count = 0;
      state.unseenDocs.forEach((metadata) => {
        if (metadata.shareType === shareType && !viewedDocs.has(metadata.docId)) {
          count++;
        }
      });
      return count;
    },
    [state.unseenDocs, viewedDocs]
  );

  return {
    /** Vérifie si un document est nouveau */
    isDocumentNew,
    /** Marque un document comme vu */
    markDocumentAsSeen,
    /** Marque plusieurs documents comme vus */
    markDocumentsAsSeen,
    /** Marque tous les documents visibles comme vus */
    markCurrentViewAsSeen,
    /** Compte les nouveaux documents par catégorie */
    getNewDocumentsCounts,
    /** Obtient le compteur pour un type de partage spécifique */
    getCountByShareType,
    /** Nombre total de documents non vus */
    totalUnseen: state.unseenDocs.size,
    /** IDs des documents non vus */
    unseenDocIds: Array.from(state.unseenDocs.keys()),
    /** Réinitialise tous les nouveaux documents */
    resetNewDocuments,
  };
}

export default useNewDocuments;
