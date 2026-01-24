/**
 * @fileoverview Document View Modal Component
 * Modal for viewing document details - Modern redesign
 */

'use client';

import {
  Dialog,
  DialogContent,
  Button,
  Box,
  Typography,
  Chip,
  IconButton,
  Avatar,
  Stack,
  Paper,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  Close,
  Download,
  Share,
  Edit,
  Storage,
  CalendarToday,
  Person,
  Business,
  Star,
  PictureAsPdf,
  Image,
  Description,
  Folder,
  InsertDriveFile,
  Schedule,
  Category,
  AutoAwesome,
  TrendingUp,
  Verified,
  Warning,
  CheckCircle,
  AccessTime,
  CloudUpload,
  Assignment,
  Shield,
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
  onEdit?: (doc: Document) => void;
}

// ============================================
// HELPERS
// ============================================

function getFileIcon(fileType?: string, mimeType?: string, size: number = 48) {
  const type = fileType?.toLowerCase() || mimeType?.toLowerCase() || '';
  
  if (type.includes('pdf')) return <PictureAsPdf sx={{ fontSize: size, color: '#E91E63' }} />;
  if (type.includes('image') || type.includes('png') || type.includes('jpg') || type.includes('jpeg')) {
    return <Image sx={{ fontSize: size, color: '#4CAF50' }} />;
  }
  if (type.includes('word') || type.includes('doc')) return <Description sx={{ fontSize: size, color: '#2196F3' }} />;
  if (type.includes('excel') || type.includes('sheet') || type.includes('xls')) {
    return <Description sx={{ fontSize: size, color: '#4CAF50' }} />;
  }
  if (type.includes('folder')) return <Folder sx={{ fontSize: size, color: '#FF9800' }} />;
  
  return <InsertDriveFile sx={{ fontSize: size, color: '#607D8B' }} />;
}

function formatDateTime(dateString?: string | null): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getPertinenceColor(pertinence?: string | null): 'success' | 'warning' | 'error' | 'default' {
  switch (pertinence?.toUpperCase()) {
    case 'HIGH': return 'success';
    case 'MEDIUM': return 'warning';
    case 'LOW': return 'error';
    default: return 'default';
  }
}

function getPertinenceLabel(pertinence?: string | null): string {
  switch (pertinence?.toUpperCase()) {
    case 'HIGH': return 'Haute';
    case 'MEDIUM': return 'Moyenne';
    case 'LOW': return 'Faible';
    default: return pertinence || 'Non définie';
  }
}

function getAiStatusInfo(status?: string | null): { color: string; bgcolor: string; label: string; icon: React.ReactNode } {
  switch (status?.toUpperCase()) {
    case 'COMPLETED':
      return { color: '#099F69', bgcolor: '#E6F5F0', label: 'Analysé', icon: <CheckCircle sx={{ fontSize: 16 }} /> };
    case 'PROCESSING':
      return { color: '#F68D2A', bgcolor: '#FFF4E5', label: 'En cours', icon: <AccessTime sx={{ fontSize: 16 }} /> };
    case 'PENDING':
      return { color: '#3385F0', bgcolor: '#EAF3FD', label: 'En attente', icon: <Schedule sx={{ fontSize: 16 }} /> };
    case 'FAILED':
      return { color: '#D32F2F', bgcolor: '#FFEBEE', label: 'Échec', icon: <Warning sx={{ fontSize: 16 }} /> };
    default:
      return { color: '#77878F', bgcolor: '#F5F5F5', label: 'Non traité', icon: <AutoAwesome sx={{ fontSize: 16 }} /> };
  }
}

// Info Card Component
function InfoCard({ icon, label, value, color = '#3385F0', bgcolor = '#EAF3FD' }: {
  icon: React.ReactNode;
  label: string;
  value: string | React.ReactNode;
  color?: string;
  bgcolor?: string;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Avatar sx={{ bgcolor, width: 40, height: 40 }}>
        <Box sx={{ color, display: 'flex' }}>{icon}</Box>
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={600} sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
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
  onEdit,
}: DocumentViewModalProps) {
  if (!doc) return null;

  const aiStatus = getAiStatusInfo((doc as any).aiProcessingStatus);
  const summary = (doc as any).summary;
  const pertinence = (doc as any).pertinence;
  const plan = (doc as any).plan;
  const uploadBatchId = (doc as any).uploadBatchId;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
        }
      }}
    >
      {/* Header with gradient background */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          p: 3,
          position: 'relative',
        }}
      >
        <IconButton 
          onClick={onClose}
          sx={{ 
            position: 'absolute', 
            top: 12, 
            right: 12, 
            color: 'white',
            bgcolor: 'rgba(255,255,255,0.1)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
          }}
        >
          <Close />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2.5 }}>
          <Box
            sx={{
              bgcolor: 'rgba(255,255,255,0.15)',
              borderRadius: 2,
              p: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {getFileIcon(doc.fileType, doc.mimeType, 40)}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography 
              variant="h6" 
              fontWeight={700} 
              sx={{ 
                mb: 0.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {doc.fileName}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 1 }}>
              <Chip 
                label={doc.category || 'Non catégorisé'} 
                size="small"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  fontWeight: 600,
                }}
              />
              <Chip 
                label={doc.type || doc.fileType} 
                size="small"
                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white' }}
              />
              {doc.momentFort && (
                <Chip 
                  icon={<Star sx={{ color: '#FFD700 !important' }} />} 
                  label="Moment Fort" 
                  size="small"
                  sx={{ bgcolor: 'rgba(255,215,0,0.2)', color: 'white' }}
                />
              )}
            </Stack>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
              {formatFileSize(doc.fileSize)} • Créé le {formatDateTime(doc.createdAt)}
            </Typography>
          </Box>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        {/* AI Summary Section */}
        {summary && (
          <Paper 
            elevation={0}
            sx={{ 
              m: 2.5, 
              p: 2.5, 
              bgcolor: '#F8FAFC',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <AutoAwesome sx={{ color: '#667eea', fontSize: 20 }} />
              <Typography variant="subtitle2" fontWeight={700} color="primary">
                Résumé IA
              </Typography>
              <Box
                sx={{
                  ml: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: aiStatus.bgcolor,
                  color: aiStatus.color,
                }}
              >
                {aiStatus.icon}
                <Typography variant="caption" fontWeight={600}>{aiStatus.label}</Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              {summary}
            </Typography>
            {pertinence && (
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingUp sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">Pertinence:</Typography>
                <Chip 
                  label={getPertinenceLabel(pertinence)} 
                  size="small" 
                  color={getPertinenceColor(pertinence)}
                  sx={{ fontWeight: 600 }}
                />
              </Box>
            )}
          </Paper>
        )}

        {/* Info Grid */}
        <Box sx={{ px: 2.5, py: 2 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: 'text.primary' }}>
            Informations
          </Typography>
          <Box 
            sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, 
              gap: 2.5,
            }}
          >
            <InfoCard
              icon={<Storage sx={{ fontSize: 20 }} />}
              label="Taille du fichier"
              value={formatFileSize(doc.fileSize)}
              color="#3385F0"
              bgcolor="#EAF3FD"
            />
            <InfoCard
              icon={<CalendarToday sx={{ fontSize: 20 }} />}
              label="Dernière modification"
              value={formatDateTime(doc.updatedAt)}
              color="#F68D2A"
              bgcolor="#FFF4E5"
            />
            <InfoCard
              icon={<Person sx={{ fontSize: 20 }} />}
              label="Créé par"
              value={doc.createdBy?.nom || 'Inconnu'}
              color="#A641FA"
              bgcolor="#F2E4FE"
            />
            <InfoCard
              icon={<CloudUpload sx={{ fontSize: 20 }} />}
              label="Source"
              value={doc.sourceType || 'upload'}
              color="#099F69"
              bgcolor="#E6F5F0"
            />
          </Box>
        </Box>

        {/* Deadline Section */}
        {doc.deadLine && (
          <Box sx={{ px: 2.5, pb: 2 }}>
            <Paper
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: doc.deadLineValid ? '#E6F5F0' : '#FFF4E5',
                border: '1px solid',
                borderColor: doc.deadLineValid ? '#099F69' : '#F68D2A',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {doc.deadLineValid ? (
                  <Verified sx={{ color: '#099F69' }} />
                ) : (
                  <Warning sx={{ color: '#F68D2A' }} />
                )}
                <Box>
                  <Typography variant="caption" color="text.secondary">Échéance</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formatDateTime(doc.deadLine)}
                    {!doc.deadLineValid && (
                      <Typography component="span" color="warning.main" sx={{ ml: 1 }}>
                        (Dépassée)
                      </Typography>
                    )}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Box>
        )}

        {/* Company & Plan Section */}
        <Box sx={{ px: 2.5, pb: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            {/* Company */}
            {doc.company && (
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Business sx={{ fontSize: 18, color: 'primary.main' }} />
                  <Typography variant="caption" fontWeight={600} color="primary">ENTREPRISE</Typography>
                </Box>
                <Typography variant="body2" fontWeight={600}>{doc.company.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {doc.company.legalStructure}
                </Typography>
              </Paper>
            )}

            {/* Plan */}
            {plan && (
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Assignment sx={{ fontSize: 18, color: 'secondary.main' }} />
                  <Typography variant="caption" fontWeight={600} color="secondary">PLAN</Typography>
                </Box>
                <Typography variant="body2" fontWeight={600}>{plan.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {plan.planType} • {plan.startDate} - {plan.endDate}
                </Typography>
              </Paper>
            )}
          </Box>
        </Box>

        {/* Access & Security */}
        {doc.minRole && (
          <Box sx={{ px: 2.5, pb: 2 }}>
            <Paper 
              variant="outlined" 
              sx={{ 
                p: 2, 
                borderRadius: 2,
                bgcolor: '#FAFAFA',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Shield sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  ACCÈS REQUIS
                </Typography>
              </Box>
              <Chip 
                label={`${doc.minRole.name} (Niveau ${doc.minRole.niveau})`}
                color="secondary"
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            </Paper>
          </Box>
        )}

        {/* Tags */}
        {doc.tags && doc.tags.length > 0 && (
          <Box sx={{ px: 2.5, pb: 2 }}>
            <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              TAGS
            </Typography>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              {doc.tags.map((tag, index) => (
                <Chip 
                  key={index} 
                  label={tag} 
                  size="small" 
                  variant="outlined"
                  sx={{ borderRadius: 1 }}
                />
              ))}
            </Stack>
          </Box>
        )}

        {/* Batch ID if exists */}
        {uploadBatchId && (
          <Box sx={{ px: 2.5, pb: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Batch ID: <code style={{ fontSize: '0.75rem' }}>{uploadBatchId}</code>
            </Typography>
          </Box>
        )}
      </DialogContent>

      {/* Actions Footer */}
      <Box 
        sx={{ 
          px: 2.5, 
          py: 2, 
          bgcolor: '#FAFAFA',
          borderTop: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          gap: 1.5,
          justifyContent: 'flex-end',
        }}
      >
        {onEdit && (
          <Button 
            variant="outlined" 
            startIcon={<Edit />} 
            onClick={() => onEdit(doc)}
            sx={{ borderRadius: 2 }}
          >
            Modifier
          </Button>
        )}
        <Button 
          variant="outlined" 
          startIcon={<Share />} 
          onClick={() => onShare?.(doc)}
          sx={{ borderRadius: 2 }}
        >
          Partager
        </Button>
        <Button 
          variant="contained" 
          startIcon={<Download />} 
          onClick={() => onDownload?.(doc)}
          sx={{ 
            borderRadius: 2,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          Télécharger
        </Button>
      </Box>
    </Dialog>
  );
}
