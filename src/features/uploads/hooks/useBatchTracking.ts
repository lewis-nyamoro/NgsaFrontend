'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { uploadService } from '../services/uploadService';
import { batchTrackingManager } from '../services/batchTrackingManager';
import { setBatchDocuments, setBatchError, setSseConnected, upsertBatchStatus, setHistoryBatches } from '@/store/slices/uploadBatchesSlice';

 const EMPTY_ARRAY: any[] = [];

export function useBatchTracking(batchId: string) {
  const dispatch = useAppDispatch();

  const batch = useAppSelector((s) => s.uploadBatches?.batchesById?.[batchId]);
  const documents = useAppSelector((s) => s.uploadBatches?.documentsByBatchId?.[batchId] ?? EMPTY_ARRAY);
  const sseConnected = useAppSelector((s) => s.uploadBatches?.sseConnectedByBatchId?.[batchId] || false);
  const error = useAppSelector((s) => s.uploadBatches?.errorsByBatchId?.[batchId] || null);

  const stoppedRef = useRef(false);
  const sseConnectedRef = useRef(false);
  const lastSseEventAtRef = useRef<number>(0);
  const docsRefreshTimeoutRef = useRef<number | null>(null);
  const stopPollingRef = useRef<null | (() => void)>(null);
  const subscriptionRef = useRef<null | { close: () => void }>(null);
  const completedRef = useRef(false);

  const isCompleted = batch?.status === 'COMPLETED';

  useEffect(() => {
    completedRef.current = Boolean(isCompleted);
  }, [isCompleted]);

  const stopAllTracking = useCallback(() => {
    stoppedRef.current = true;

    try {
      subscriptionRef.current?.close();
    } finally {
      subscriptionRef.current = null;
    }

    stopPollingRef.current?.();
    stopPollingRef.current = null;

    if (docsRefreshTimeoutRef.current) {
      window.clearTimeout(docsRefreshTimeoutRef.current);
      docsRefreshTimeoutRef.current = null;
    }

    batchTrackingManager.close(batchId);
    sseConnectedRef.current = false;
    dispatch(setSseConnected({ batchId, connected: false }));
  }, [batchId, dispatch]);

  const progress = useMemo(() => {
    const total = batch?.fileCount ?? 0;
    if (!total) return 0;
    const done = (batch?.completedCount ?? 0) + (batch?.failedCount ?? 0);
    return Math.round((done / total) * 100);
  }, [batch?.fileCount, batch?.completedCount, batch?.failedCount]);

  const refreshStatus = useCallback(async () => {
    if (stoppedRef.current || completedRef.current) return;
    try {
      const status = await uploadService.getBatchStatus(batchId);
      dispatch(upsertBatchStatus(status));
      dispatch(setBatchError({ batchId, error: null }));

      if (status?.status === 'COMPLETED') {
        completedRef.current = true;
        stopAllTracking();
      }
    } catch (e: any) {
      dispatch(setBatchError({ batchId, error: e?.message || 'Erreur lors de la récupération du status' }));
    }
  }, [batchId, dispatch, stopAllTracking]);

  const refreshDocuments = useCallback(async () => {
    if (stoppedRef.current || completedRef.current) return;
    try {
      const docs = await uploadService.getBatchDocuments(batchId);
      dispatch(setBatchDocuments({ batchId, documents: docs }));

      if (Array.isArray(docs) && docs.length > 0) {
        const completedCount = docs.filter((d) => d.aiProcessingStatus === 'COMPLETED').length;
        const failedCount = docs.filter((d) => d.aiProcessingStatus === 'FAILED').length;
        const processingCount = docs.filter((d) => d.aiProcessingStatus === 'PROCESSING').length;
        const pendingCount = docs.filter((d) => d.aiProcessingStatus === 'PENDING').length;

        const fileCount = docs.length;
        const done = completedCount + failedCount;
        const status = done >= fileCount ? 'COMPLETED' : 'AI_PROCESSING';

        dispatch(
          upsertBatchStatus(
            {
              batchId,
              status,
              fileCount,
              pendingCount,
              processingCount,
              completedCount,
              failedCount,
            } as any
          )
        );

        if (status === 'COMPLETED') {
          completedRef.current = true;
          stopAllTracking();
        }
      }

      dispatch(setBatchError({ batchId, error: null }));
    } catch (e: any) {
      dispatch(setBatchError({ batchId, error: e?.message || 'Erreur lors de la récupération des documents' }));
    }
  }, [batchId, dispatch, stopAllTracking]);

  const getBatchHistory = useCallback(async (page: number = 0, size: number = 20, append: boolean = false) => {
    if (stoppedRef.current || completedRef.current) return;
    try{
      const response = await uploadService.getBatchHistory(page, size);
      dispatch(setHistoryBatches({
        batches: response.batches || [],
        total: response.total,
        totalPages: response.totalPages,
        page: response.page,
        size: response.size,
        append,
      }));
    }catch(e: any){
      dispatch(setBatchError({ batchId, error: e?.message || 'Erreur lors de la récupération de l\'historique' }));
    }
   }, [dispatch, batchId]) 

 

  useEffect(() => {
    if (!batchId) return;

    // If the batch is already completed in store, don't start tracking.
    if (completedRef.current) {
      stopAllTracking();
      return;
    }

    stoppedRef.current = false;

    const startPolling = () => {
      const statusInterval = window.setInterval(async () => {
        if (stoppedRef.current || completedRef.current) return;

        // SSE is the primary mechanism; polling is a fallback when SSE is not connected
        // However, SSE can be "connected" but stop emitting events. In that case, we resume polling.
        const sseIsFresh =
          sseConnectedRef.current &&
          lastSseEventAtRef.current > 0 &&
          Date.now() - lastSseEventAtRef.current < 10000;

        if (sseIsFresh) return;
        if (sseConnectedRef.current && !sseIsFresh) {
          sseConnectedRef.current = false;
          dispatch(setSseConnected({ batchId, connected: false }));
        }
        await refreshStatus();
      }, 2500);

      const docsInterval = window.setInterval(async () => {
        if (stoppedRef.current || completedRef.current) return;

        const sseIsFresh =
          sseConnectedRef.current &&
          lastSseEventAtRef.current > 0 &&
          Date.now() - lastSseEventAtRef.current < 10000;

        if (sseIsFresh) return;
        if (sseConnectedRef.current && !sseIsFresh) {
          sseConnectedRef.current = false;
          dispatch(setSseConnected({ batchId, connected: false }));
        }
        await refreshDocuments();
      }, 8000);

      return () => {
        window.clearInterval(statusInterval);
        window.clearInterval(docsInterval);
      };
    };

    let stopPolling: null | (() => void) = null;
    let subscription: { close: () => void } | null = null;
    try {
      subscription = batchTrackingManager.subscribe(batchId, {
        onBatch: (payload) => {
          if (stoppedRef.current || completedRef.current) return;
          sseConnectedRef.current = true;
          lastSseEventAtRef.current = Date.now();
          dispatch(setSseConnected({ batchId, connected: true }));
          dispatch(upsertBatchStatus(payload as any));

          if ((payload as any)?.status === 'COMPLETED') {
            completedRef.current = true;
            stopAllTracking();
            return;
          }

          // Refresh documents on SSE events with a small throttle
          if (docsRefreshTimeoutRef.current) return;
          docsRefreshTimeoutRef.current = window.setTimeout(async () => {
            docsRefreshTimeoutRef.current = null;
            if (stoppedRef.current || completedRef.current) return;
            await refreshDocuments();
          }, 1500);
        },
        onError: () => {
          sseConnectedRef.current = false;
          dispatch(setSseConnected({ batchId, connected: false }));
          if (!stopPolling) stopPolling = startPolling();
        },
      });
    } catch (e: any) {
      sseConnectedRef.current = false;
      dispatch(setSseConnected({ batchId, connected: false }));
      dispatch(setBatchError({ batchId, error: e?.message || 'Erreur SSE batch' }));
      if (!stopPolling) stopPolling = startPolling();
    }

    subscriptionRef.current = subscription;

    refreshStatus();
    refreshDocuments();

    stopPolling = startPolling();
    stopPollingRef.current = stopPolling;

    return () => {
      stoppedRef.current = true;
      sseConnectedRef.current = false;
      dispatch(setSseConnected({ batchId, connected: false }));
      subscription?.close();
      subscriptionRef.current = null;
      if (stopPolling) stopPolling();
      stopPollingRef.current = null;

      if (docsRefreshTimeoutRef.current) {
        window.clearTimeout(docsRefreshTimeoutRef.current);
        docsRefreshTimeoutRef.current = null;
      }
    };
  }, [batchId, dispatch, refreshDocuments, refreshStatus, stopAllTracking]);

  useEffect(() => {
    if (!batchId) return;
    if (!isCompleted) return;

    stopAllTracking();
  }, [batchId, isCompleted, dispatch]);

  return {
    batch,
    documents,
    sseConnected,
    error,
    progress,
    refreshStatus,
    refreshDocuments,
    getBatchHistory,
    refreshAll: async () => {
      await refreshStatus();
      await refreshDocuments();
    },
  };
}
