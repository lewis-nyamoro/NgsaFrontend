/**
 * @fileoverview Document View Modal Component
 * Modal for viewing document details
 */

'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  IconButton,
  Avatar,
  Divider,
  Stack,
  Paper,
  Alert,
} from '@mui/material';
import {
  Close,
  Download,
  Share,
  Storage,
  CalendarToday,
  Person,
  Info,
  Star,
  PictureAsPdf,
  Image,
  Description,
  Folder,
  InsertDriveFile,
} from '@mui/icons-material';
import { Document, formatFileSize } from '../types';

// ============================================
// TYPES
// ============================================

export interface DocumentViewModalProps {
  open: boolean;
  onClose: () => void;
  document: Document | null;
  onDownload?: (doc: Document) => void;
  onShare?: (doc: Document) => void;
}

// ============================================
// HELPERS
// ============================================

function DocumentIcon({ fileType, mimeType }: { fileType?: string; mimeType?: string }) {
  const type = fileType?.toLowerCase() || mimeType?.toLowerCase() || '';
  
  if (type.includes('pdf')) return <PictureAsPdf sx={{ color: '#D02241' }} />;
  if (type.includes('image') || type.includes('png') || type.includes('jpg')) {
    return <Image sx={{ color: '#099F69' }} />;
  }
  if (type.includes('word') || type.includes('doc')) return <Description sx={{ color: '#3385F0' }} />;
  if (type.includes('folder')) return <Folder sx={{ color: '#F68D2A' }} />;
  
  return <InsertDriveFile sx={{ color: '#77878F' }} />;
}

// ============================================
// COMPONENT
// ============================================

export function DocumentViewModal({
  open,
  onClose,
  document: doc,
  onDownload,
  onShare,
}: DocumentViewModalProps) {
  if (!doc) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <DocumentIcon fileType={doc.fileType} mimeType={doc.mimeType} />
          <Box>
            <Box component="span" sx={{ fontWeight: 600, fontSize: '1.25rem' }}>
              {doc.fileName}
            </Box>
            <Typography variant="body2" color="text.secondary">
              {doc.filePath}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Info Grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#EAF3FD' }}>
              <Storage sx={{ color: '#3385F0' }} />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Taille</Typography>
              <Typography variant="body2" fontWeight={500}>
                {doc.fileSize ? formatFileSize(doc.fileSize) : 'N/A'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#FEEFE1' }}>
              <CalendarToday sx={{ color: '#F68D2A' }} />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Modifié le</Typography>
              <Typography variant="body2" fontWeight={500}>
                {doc.updatedAt ? new Date(doc.updatedAt).toLocaleDateString('fr-FR') : 'N/A'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#F2E4FE' }}>
              <Person sx={{ color: '#A641FA' }} />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Créé par</Typography>
              <Typography variant="body2" fontWeight={500}>
                {doc.createdBy?.nom || 'Inconnu'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#E6F5F0' }}>
              <Info sx={{ color: '#099F69' }} />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Type</Typography>
              <Typography variant="body2" fontWeight={500}>
                {doc.mimeType || doc.fileType || 'N/A'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Entreprise */}
        {doc.company && (
          <>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Entreprise
            </Typography>
            <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
              <Typography variant="body2" fontWeight={500}>{doc.company.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {doc.company.address}
              </Typography>
            </Paper>
          </>
        )}

        {/* Catégorie et Tags */}
        <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
          <Chip label={doc.category || 'Non catégorisé'} color="primary" variant="outlined" />
          <Chip label={doc.type} size="small" />
          {doc.sourceType && <Chip label={doc.sourceType} size="small" variant="outlined" />}
          {doc.momentFort && <Chip icon={<Star />} label="Moment Fort" color="warning" variant="outlined" />}
          {doc.isFavorite && <Chip icon={<Star />} label="Favori" color="warning" variant="outlined" />}
        </Box>

        {/* Échéance */}
        {doc.deadLine && (
          <>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Échéance
            </Typography>
            <Alert severity={doc.deadLineValid ? 'success' : 'warning'} sx={{ mb: 3 }}>
              {new Date(doc.deadLine).toLocaleDateString('fr-FR')}
              {!doc.deadLineValid && ' - Échéance dépassée'}
            </Alert>
          </>
        )}

        {/* Rôle minimum */}
        {doc.minRole && (
          <>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Accès requis
            </Typography>
            <Chip 
              label={`${doc.minRole.name} (Niveau ${doc.minRole.niveau})`}
              color="secondary"
              sx={{ mb: 3 }}
            />
          </>
        )}

        {/* Tags */}
        {doc.tags && doc.tags.length > 0 && (
          <>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Tags
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {doc.tags.map((tag, index) => (
                <Chip key={index} label={tag} size="small" />
              ))}
            </Stack>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button variant="outlined" startIcon={<Share />} onClick={() => onShare?.(doc)}>
          Partager
        </Button>
        <Button variant="contained" startIcon={<Download />} onClick={() => onDownload?.(doc)}>
          Télécharger
        </Button>
      </DialogActions>
    </Dialog>
  );
}
