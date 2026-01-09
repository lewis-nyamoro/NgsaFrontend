'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Paper,
  Stack,
  Button,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import {
  Inbox,
  Send,
  CalendarToday,
  Person,
  Business,
  PictureAsPdf,
  Description,
  Download,
  History,
  Print,
  Reply,
  CheckCircle,
  Visibility,
  Edit,
  Image as ImageIcon,
  VideoLibrary,
  InsertDriveFile,
} from '@mui/icons-material';
import { BaseModal } from '../../../components/common/modals/BaseModal';
import { DocumentViewer } from '@/components/common/viewers/DocumentViewer';
import { Courrier, statusConfig, mapPertinanceToStatut } from '@/features/courriers/types';

interface CourrierViewModalProps {
  open: boolean;
  onClose: () => void;
  courrier: Courrier | null;
  onReply?: (courrier: Courrier) => void;
  onMarkAsRead?: (courrier: Courrier) => void;
  isMarkingAsRead?: boolean;
}

const getStatutChip = (status: Courrier['status']) => {
  const { label, color, bg } = statusConfig[status];
  return <Chip label={label} size="small" sx={{ bgcolor: bg, color, fontWeight: 500, fontSize: '0.7rem', height: 22 }} />;
};

export function CourrierViewModal({
  open,
  onClose,
  courrier,
  onReply,
  onMarkAsRead,
  isMarkingAsRead = false,
}: CourrierViewModalProps) {
  const [isPrinting, setIsPrinting] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ url: string; name: string; type: string } | null>(null);

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  const handleViewFile = (fichier: any) => {
    setSelectedFile({
      url: fichier.url || fichier.path || '#',
      name: fichier.nom || fichier.name || 'Document',
      type: fichier.type || fichier.mimeType || 'application/octet-stream',
    });
    setViewerOpen(true);
  };

  const handleDownloadFile = (fichier: any) => {
    const link = document.createElement('a');
    link.href = fichier.url || fichier.path || '#';
    link.download = fichier.nom || fichier.name || 'document';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (type: string) => {
    const fileType = type.toLowerCase();
    if (fileType.includes('pdf')) return <PictureAsPdf sx={{ color: '#D02241', fontSize: 20 }} />;
    if (fileType.includes('word') || fileType.includes('doc')) return <Description sx={{ color: '#2B579A', fontSize: 20 }} />;
    if (fileType.includes('excel') || fileType.includes('sheet')) return <Description sx={{ color: '#217346', fontSize: 20 }} />;
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return <Description sx={{ color: '#D24726', fontSize: 20 }} />;
    if (fileType.includes('image')) return <ImageIcon sx={{ color: '#099F69', fontSize: 20 }} />;
    if (fileType.includes('video')) return <VideoLibrary sx={{ color: '#F68D2A', fontSize: 20 }} />;
    return <InsertDriveFile sx={{ color: '#77878F', fontSize: 20 }} />;
  };

  const getFileColor = (type: string) => {
    const fileType = type.toLowerCase();
    if (fileType.includes('pdf')) return '#F9E2E6';
    if (fileType.includes('word') || fileType.includes('doc')) return '#E8F0FE';
    if (fileType.includes('excel') || fileType.includes('sheet')) return '#E6F4EA';
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return '#FEE7E3';
    if (fileType.includes('image')) return '#E6F5F0';
    if (fileType.includes('video')) return '#FEEFE1';
    return '#F4F7F9';
  };

  if (!courrier) return null;

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {courrier.reference || courrier.id}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {courrier.objet || courrier.subject}
          </Typography>
        </Box>
      }
      maxWidth="md"
      actions={
        <>
          <Button 
            variant="outlined" 
            startIcon={isPrinting ? <CircularProgress size={16} /> : <Print />}
            onClick={handlePrint}
            disabled={isPrinting}
          >
            {isPrinting ? 'Impression...' : 'Imprimer'}
          </Button>
          <Button 
            variant="outlined" 
            startIcon={<Reply />} 
            onClick={() => { onClose(); onReply?.(courrier); }}
          >
            Répondre
          </Button>
          <Button 
            variant="contained" 
            startIcon={isMarkingAsRead ? <CircularProgress size={16} color="inherit" /> : <CheckCircle />} 
            onClick={() => { onMarkAsRead?.(courrier); }}
            disabled={isMarkingAsRead}
          >
            {isMarkingAsRead ? 'Traitement...' : 'Marquer traité'}
          </Button>
        </>
      }
    >
      {/* Info Header */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: courrier.type === 'entrant' ? '#EAF3FD' : '#E6F5F0' }}>
            {courrier.type === 'entrant' ? <Inbox sx={{ color: '#3385F0' }} /> : <Send sx={{ color: '#099F69' }} />}
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Type</Typography>
            <Typography variant="body2" fontWeight={500}>
              {courrier.type === 'entrant' ? 'Courrier Entrant' : 'Courrier Sortant'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#FEEFE1' }}>
            <CalendarToday sx={{ color: '#F68D2A' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Date</Typography>
            <Typography variant="body2" fontWeight={500}>{courrier.date || courrier.dateCreation}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#F2E4FE' }}>
            <Person sx={{ color: '#A641FA' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {courrier.type === 'entrant' ? 'Expéditeur' : 'Destinataire'}
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {courrier.type === 'entrant' ? (courrier.expediteur || courrier.sender) : (courrier.destinataire || 'Non spécifié')}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#E6F5F0' }}>
            <Business sx={{ color: '#099F69' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Service</Typography>
            <Typography variant="body2" fontWeight={500}>{courrier.service || 'Non assigné'}</Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Statut et Priorité */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        {getStatutChip(courrier.statut || mapPertinanceToStatut(courrier.pertinance))}
        {(courrier.priorite === 'urgente' || courrier.status === 'haute') && (
          <Chip label="Urgent" size="small" color="error" />
        )}
      </Box>

      {/* Contenu */}
      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
        Contenu
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
          {courrier.contenu || courrier.content || 'Aucun contenu disponible'}
        </Typography>
      </Paper>

      {/* Pièces jointes */}
      {courrier.fichiers && courrier.fichiers.length > 0 && (
        <>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
            Pièces jointes ({courrier.fichiers.length})
          </Typography>
          <Stack spacing={1} sx={{ mb: 3 }}>
            {courrier.fichiers.map((fichier, index) => (
              <Paper 
                key={index} 
                variant="outlined" 
                sx={{ 
                  p: 1.5, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: 'grey.50',
                    borderColor: 'primary.main',
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: getFileColor(fichier.type || '') }}>
                    {getFileIcon(fichier.type || '')}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight={500}>{fichier.nom}</Typography>
                    <Typography variant="caption" color="text.secondary">{fichier.taille}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <IconButton 
                    size="small" 
                    onClick={() => handleViewFile(fichier)}
                    sx={{ 
                      color: 'primary.main',
                      '&:hover': { bgcolor: 'primary.lighter' }
                    }}
                  >
                    <Visibility fontSize="small" />
                  </IconButton>
                  <IconButton 
                    size="small"
                    onClick={() => handleDownloadFile(fichier)}
                    sx={{ 
                      color: 'success.main',
                      '&:hover': { bgcolor: 'success.lighter' }
                    }}
                  >
                    <Download fontSize="small" />
                  </IconButton>
                </Box>
              </Paper>
            ))}
          </Stack>
        </>
      )}

      {/* Historique */}
      {courrier.historique && courrier.historique.length > 0 && (
        <>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
            Historique
          </Typography>
          <List dense>
            {courrier.historique.map((item, index) => (
              <ListItem key={index} sx={{ px: 0 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <History fontSize="small" color="action" />
                </ListItemIcon>
                <ListItemText
                  primary={item.action}
                  secondary={`${item.date} • ${item.utilisateur}`}
                  primaryTypographyProps={{ variant: 'body2' }}
                  secondaryTypographyProps={{ variant: 'caption' }}
                />
              </ListItem>
            ))}
          </List>
        </>
      )}

      {/* Document Viewer Dialog */}
      <Dialog
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: '90vh',
            maxHeight: '90vh',
          }
        }}
      >
        <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
          {selectedFile && (
            <DocumentViewer
              fileUrl={selectedFile.url}
              fileName={selectedFile.name}
              fileType={selectedFile.type}
              onClose={() => setViewerOpen(false)}
              onDownload={() => {
                const link = document.createElement('a');
                link.href = selectedFile.url;
                link.download = selectedFile.name;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              allowEdit={selectedFile.type.includes('word') || selectedFile.type.includes('excel') || selectedFile.type.includes('powerpoint')}
            />
          )}
        </DialogContent>
      </Dialog>
    </BaseModal>
  );
}
