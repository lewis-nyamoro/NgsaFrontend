'use client';

import { Box, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { AccessTime, CheckCircle } from '@mui/icons-material';
import type { UploadBatchTracking } from '../types';

function formatDateTime(dateString?: string | null): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const statusLabel: Record<UploadBatchTracking['status'], string> = {
  UPLOADING: 'UPLOADING',
  AI_PROCESSING: 'AI_PROCESSING',
  COMPLETED: 'COMPLETED',
};

const statusColor: Record<UploadBatchTracking['status'], 'default' | 'info' | 'success' | 'warning'> = {
  UPLOADING: 'info',
  AI_PROCESSING: 'warning',
  COMPLETED: 'success',
};

export interface BatchProgressCardProps {
  batch: UploadBatchTracking;
}

export function BatchProgressCard({ batch }: BatchProgressCardProps) {
  const done = batch.completedCount + batch.failedCount;
  const total = batch.fileCount || 1;
  const progress = Math.round((done / total) * 100);

  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack spacing={2}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Batch {batch.batchId}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {batch.fileCount} fichier(s) • IA: {batch.useAI ? 'ON' : 'OFF'}
            </Typography>
          </Box>
          <Chip label={statusLabel[batch.status]} color={statusColor[batch.status]} size="small" />
        </Box>

        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" fontWeight={600}>
              Progression
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {progress}%
            </Typography>
          </Box>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 999 }} />
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">Pending</Typography>
            <Typography variant="body2" fontWeight={700}>{batch.pendingCount}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Processing</Typography>
            <Typography variant="body2" fontWeight={700}>{batch.processingCount}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Completed</Typography>
            <Typography variant="body2" fontWeight={700}>{batch.completedCount}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Failed</Typography>
            <Typography variant="body2" fontWeight={700}>{batch.failedCount}</Typography>
          </Box>
        </Box>

        {/* Dates */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Box>
              <Typography variant="caption" color="text.secondary">Créé le</Typography>
              <Typography variant="body2" fontWeight={600}>{formatDateTime(batch.createdAt)}</Typography>
            </Box>
          </Box>
          {batch.aiCompletedAt && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
              <Box>
                <Typography variant="caption" color="text.secondary">IA terminée le</Typography>
                <Typography variant="body2" fontWeight={600}>{formatDateTime(batch.aiCompletedAt)}</Typography>
              </Box>
            </Box>
          )}
        </Box>
      </Stack>
    </Paper>
  );
}
