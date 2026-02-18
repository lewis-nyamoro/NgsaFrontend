'use client';

import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { uploadService } from '../services/uploadService';
import { upsertBatchStatus } from '@/store/slices/uploadBatchesSlice';

const POLL_INTERVAL_MS = 5000;

/**
 * Hook global monté dans le layout protégé.
 * Surveille tous les batches actifs (UPLOADING | AI_PROCESSING) en Redux
 * et poll leur statut jusqu'à complétion, peu importe la page courante.
 */
export function useActiveBatchesWatcher() {
  const dispatch = useAppDispatch();
  const batches = useAppSelector((s) => s.uploadBatches?.batchesById ?? {});
  const intervalsRef = useRef<Record<string, number>>({});

  const activeBatchIds = Object.values(batches)
    .filter((b) => b.status === 'UPLOADING' || b.status === 'AI_PROCESSING')
    .map((b) => b.batchId);

  useEffect(() => {
    const currentIds = new Set(activeBatchIds);

    // Arrêter les intervals des batches qui ne sont plus actifs
    Object.keys(intervalsRef.current).forEach((id) => {
      if (!currentIds.has(id)) {
        window.clearInterval(intervalsRef.current[id]);
        delete intervalsRef.current[id];
      }
    });

    // Démarrer un interval pour chaque nouveau batch actif
    activeBatchIds.forEach((batchId) => {
      if (intervalsRef.current[batchId]) return;

      const poll = async () => {
        try {
          const status = await uploadService.getBatchStatus(batchId);
          dispatch(upsertBatchStatus(status));

          if (status?.status === 'COMPLETED') {
            window.clearInterval(intervalsRef.current[batchId]);
            delete intervalsRef.current[batchId];
          }
        } catch {
          // Silencieux — on réessaie au prochain tick
        }
      };

      // Poll immédiat puis à intervalle régulier
      poll();
      intervalsRef.current[batchId] = window.setInterval(poll, POLL_INTERVAL_MS);
    });

    return () => {
      // Nettoyage au démontage du layout (déconnexion)
      Object.values(intervalsRef.current).forEach((id) => window.clearInterval(id));
      intervalsRef.current = {};
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBatchIds.join(','), dispatch]);
}
