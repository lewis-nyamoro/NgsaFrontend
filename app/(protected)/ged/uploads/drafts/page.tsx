'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
  const { getBatchHistory } = useBatchTracking('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const batches = useMemo(() => historyBatches, [historyBatches]);

  const refreshActiveBatches = useCallback(async () => {
    console.log("refreshActiveBatches appelée");
    setIsRefreshing(current => {
      if (current) return false; // Si déjà en cours, on ne fait rien
      
      console.log("Lancement du refresh, current était:", current);
      // Lance l'opération async après la mise à jour
      (async () => {
        try {
          const active = batches.filter((b) => b.status !== 'COMPLETED');
          console.log("Active batches trouvés:", active.length);
          await Promise.all(
            active.map(async (b) => {
              try {
                console.log("Appel API pour batch:", b.batchId);
                const status = await uploadService.getBatchStatus(b.batchId);
                console.log("Status reçu:", status);
                dispatch(upsertBatchStatus(status));
              } catch (e: any) {
                console.log("Erreur pour batch", b.batchId, ":", e);
                dispatch(setBatchError({ batchId: b.batchId, error: e?.message || 'Erreur rafraîchissement batch' }));
              }
            })
          );
        } finally {
          console.log("Fin du refresh");
          setIsRefreshing(false);
        }
      })();
      
      return true; // Met à jour l'état à true
    });
  }, [batches, dispatch]);

  useEffect(() => {
    const loadBatches = async () => {
      setIsLoading(true);
      try {
        await getBatchHistory();
      } finally {
        setIsLoading(false);
      }
    };
    loadBatches();
  }, [getBatchHistory]);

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
            <Button variant="contained" onClick={() => router.push('/ged/uploads')}>Suivi uploads</Button>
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
          <Stack spacing={2}>
            {batches.map((b) => (
              <Box key={b.batchId} onClick={() => router.push(`/ged/uploads/batch/${b.batchId}`)} sx={{ cursor: 'pointer' }}>
                <BatchProgressCard batch={b} />
              </Box>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
