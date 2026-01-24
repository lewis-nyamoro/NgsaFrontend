'use client';

import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { BatchDocument, AiProcessingStatus } from '../types';

const statusColor: Record<AiProcessingStatus, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
  PENDING: 'warning',
  PROCESSING: 'info',
  COMPLETED: 'success',
  FAILED: 'error',
};

export interface BatchDocumentsTableProps {
  documents: BatchDocument[];
}

export function BatchDocumentsTable({ documents }: BatchDocumentsTableProps) {
  return (
    <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            <TableCell>Nom</TableCell>
            <TableCell>Statut IA</TableCell>
            <TableCell>Catégorie</TableCell>
            <TableCell>Summary</TableCell>
            <TableCell>Pertinence</TableCell>
            <TableCell>Erreur</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id} hover>
              <TableCell>
                <Typography variant="body2" fontWeight={600} sx={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {doc.fileName}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip label={doc.aiProcessingStatus} size="small" color={statusColor[doc.aiProcessingStatus]} />
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {doc.category || '-'}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {doc.summary || '-'}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {doc.pertinence || '-'}
                </Typography>
              </TableCell>
              <TableCell>
                <Box sx={{ maxWidth: 320 }}>
                  <Typography variant="body2" color={doc.error ? 'error.main' : 'text.secondary'} sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.error || '-'}
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
