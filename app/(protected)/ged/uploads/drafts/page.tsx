'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Box, Button, Paper, Stack, Typography, Alert, CircularProgress } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { BatchProgressCard } from '@/features/uploads/components';
import { uploadService } from '@/features/uploads';
import { setBatchError, upsertBatchStatus } from '@/store/slices/uploadBatchesSlice';
import { useBatchTracking } from '@/features/uploads/hooks/useBatchTracking';
import { PageLoader } from '@/components/common/feedback';

export default function DraftsUploadsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const historyBatches = useAppSelector((s) => s.uploadBatches.historyBatches);
  const historyMeta = useAppSelector((s) => s.uploadBatches.historyMeta);
  const { getBatchHistory } = useBatchTracking('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const batches = useMemo(() => historyBatches, [historyBatches]);

  const refreshActiveBatches = useCallback(async () => {
    setIsRefreshing(current => {
      if (current) return false; // Si déjà en cours, on ne fait rien
      
      // Lance l'opération async après la mise à jour
      (async () => {
        try {
          const active = batches.filter((b) => b.status !== 'COMPLETED');
          await Promise.all(
            active.map(async (b) => {
              try {
                const status = await uploadService.getBatchStatus(b.batchId);
                dispatch(upsertBatchStatus(status));
              } catch (e: any) {
                dispatch(setBatchError({ batchId: b.batchId, error: e?.message || 'Erreur rafraîchissement batch' }));
              }
            })
          );
        } finally {
          setIsRefreshing(false);
        }
      })();
      
      return true; // Met à jour l'état à true
    });
  }, [batches, dispatch]);

  // Initial load
  useEffect(() => {
    const loadBatches = async () => {
      setIsLoading(true);
      try {
        await getBatchHistory(0, 20, false);
      } finally {
        setIsLoading(false);
      }
    };
    loadBatches();
  }, [getBatchHistory]);

  // Load more function
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !historyMeta.hasMore) return;
    
    setIsLoadingMore(true);
    try {
      await getBatchHistory(historyMeta.page + 1, 20, true);
    } finally {
      setIsLoadingMore(false);
    }
  }, [getBatchHistory, historyMeta.page, historyMeta.hasMore, isLoadingMore]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (isLoading || !loadMoreRef.current) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && historyMeta.hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observerRef.current.observe(loadMoreRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [isLoading, historyMeta.hasMore, isLoadingMore, loadMore]);

  if (isLoading) {
    return <PageLoader message="Chargement des uploads..." />;
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h5" fontWeight={800}>
              Drafts / Uploads en cours
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Suivi des batches récents (en cours et terminés)
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={() => router.push('/ged/documents')}>Importer</Button>
            <Button variant="contained" onClick={() => router.push('/ged/uploads')}>suivi analyse IA</Button>
            <Button 
              variant="contained" 
              onClick={() => refreshActiveBatches}
              disabled={isRefreshing}
              startIcon={isRefreshing ? <CircularProgress size={16} /> : undefined}
            >
              {isRefreshing ? 'Rafraîchissement...' : 'Rafraîchir'}
            </Button>
          </Stack>
        </Box>

        {batches.length === 0 ? (
          <Paper sx={{ p: 3 }}>
            <Alert severity="info">Aucun batch suivi pour le moment.</Alert>
          </Paper>
        ) : (
          <>
            <Stack spacing={2}>
              {batches.map((b) => (
                <Box key={b.batchId} onClick={() => router.push(`/ged/uploads/batch/${b.batchId}`)} sx={{ cursor: 'pointer' }}>
                  <BatchProgressCard batch={b} />
                </Box>
              ))}
            </Stack>

            {/* Infinite scroll trigger */}
            {historyMeta.hasMore && (
              <Box ref={loadMoreRef} sx={{ py: 2, textAlign: 'center' }}>
                {isLoadingMore && (
                  <CircularProgress size={32} />
                )}
              </Box>
            )}

            {/* End of list indicator */}
            {!historyMeta.hasMore && batches.length > 0 && (
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Tous les batches chargés ({historyMeta.total} au total)
                </Typography>
              </Paper>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
