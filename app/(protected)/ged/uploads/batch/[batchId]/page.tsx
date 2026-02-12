'use client';

import { useParams, useRouter } from 'next/navigation';
import { Box, Button, Paper, Stack, Typography, Alert, Chip } from '@mui/material';
import { BatchDocumentsTable, BatchProgressCard } from '@/features/uploads/components';
import { useBatchTracking } from '@/features/uploads';

export default function BatchDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const batchId = String((params as any)?.batchId || '');

  const { batch, documents, sseConnected, error, refreshAll } = useBatchTracking(batchId);

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h5" fontWeight={800}>
              Détails batch
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Suivi temps réel (SSE) + fallback polling
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip size="small" label={sseConnected ? 'SSE: connecté' : 'SSE: fallback polling'} color={sseConnected ? 'success' : 'default'} />
            <Button variant="outlined" onClick={() => router.push('/ged/uploads')}>
              suivi analyse IA
            </Button>
            <Button variant="contained" onClick={refreshAll}>
              Rafraîchir
            </Button>
          </Stack>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        {!batch ? (
          <Paper sx={{ p: 3 }}>
            <Alert severity="warning">Batch introuvable ou en cours de chargement...</Alert>
          </Paper>
        ) : (
          <BatchProgressCard batch={batch} />
        )}

        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Documents du batch
          </Typography>
          <BatchDocumentsTable documents={documents} />
        </Box>
      </Stack>
    </Box>
  );
}
