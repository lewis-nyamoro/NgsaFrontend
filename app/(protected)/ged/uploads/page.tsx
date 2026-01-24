'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { BatchProgressCard } from '@/features/uploads/components';
import { uploadService } from '@/features/uploads';
import { setBatchError, upsertBatchStatus } from '@/store/slices/uploadBatchesSlice';

export default function UploadsTrackingPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const batchIds = useAppSelector((s) => s.uploadBatches.batchIds);
  const batchesById = useAppSelector((s) => s.uploadBatches.batchesById);

  const batches = useMemo(() => batchIds.map((id) => batchesById[id]).filter(Boolean), [batchIds, batchesById]);
  const activeBatches = useMemo(() => batches.filter((b) => b.status !== 'COMPLETED'), [batches]);
  const completedBatches = useMemo(() => batches.filter((b) => b.status === 'COMPLETED'), [batches]);

  const refreshActiveBatches = useCallback(async () => {
    if (activeBatches.length === 0) return;

    await Promise.all(
      activeBatches.map(async (b) => {
        try {
          const status = await uploadService.getBatchStatus(b.batchId);
          dispatch(upsertBatchStatus(status));
        } catch (e: any) {
          dispatch(setBatchError({ batchId: b.batchId, error: e?.message || 'Erreur rafraîchissement batch' }));
        }
      })
    );
  }, [activeBatches, dispatch]);

  useEffect(() => {
    if (activeBatches.length === 0) return;
    console.log("batches id", batchIds)
    console.log("batches length " , batches)
    const interval = window.setInterval(() => {
      refreshActiveBatches();
    }, 4000);

    return () => {
      window.clearInterval(interval);
    };
  }, [activeBatches.length, refreshActiveBatches]);

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h5" fontWeight={800}>
              Suivi des uploads
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Progression de l’analyse IA pour vos batches
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={() => router.push('/ged/documents')} startIcon={<CloudUpload />}>
              Importer
            </Button>
            <Button variant="text" onClick={() => router.push('/ged/uploads/drafts')}>
              Historique
            </Button>
            <Button variant="contained" onClick={() => refreshActiveBatches()}>
              Rafraîchir
            </Button>
          </Stack>
        </Box>

        {batches.length === 0 ? (
          <Paper sx={{ p: 3 }}>
            <Alert severity="info">Aucun batch suivi pour le moment. Lance un upload multiple depuis GED / Documents.</Alert>
          </Paper>
        ) : (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1 }}>
                En cours ({activeBatches.length})
              </Typography>
              {activeBatches.length === 0 ? (
                <Paper sx={{ p: 2.5 }}>
                  <Alert severity="success">Aucun upload en cours.</Alert>
                </Paper>
              ) : (
                <Stack spacing={2}>
                  {activeBatches.map((b) => (
                    <Box key={b.batchId} onClick={() => router.push(`/ged/uploads/batch/${b.batchId}`)} sx={{ cursor: 'pointer' }}>
                      <BatchProgressCard batch={b} />
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1 }}>
                Terminés ({completedBatches.length})
              </Typography>
              {completedBatches.length === 0 ? (
                <Paper sx={{ p: 2.5 }}>
                  <Alert severity="info">Aucun batch terminé pour le moment.</Alert>
                </Paper>
              ) : (
                <Stack spacing={2}>
                  {completedBatches.map((b) => (
                    <Box key={b.batchId} onClick={() => router.push(`/ged/uploads/batch/${b.batchId}`)} sx={{ cursor: 'pointer' }}>
                      <BatchProgressCard batch={b} />
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
