'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Tooltip,
} from '@mui/material';
import {
  PictureAsPdf,
  Description,
  Edit,
  Download,
  Visibility,
  ZoomIn,
  ZoomOut,
  Fullscreen,
  Close,
  Image as ImageIcon,
  VideoLibrary,
  InsertDriveFile,
} from '@mui/icons-material';

interface DocumentViewerProps {
  fileUrl: string;
  fileName: string;
  fileType: string;
  onClose?: () => void;
  onDownload?: () => void;
  allowEdit?: boolean;
}

// Détection du type de fichier
const getFileCategory = (fileType: string, fileName: string): string => {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';
  const type = fileType.toLowerCase();

  if (type.includes('pdf') || extension === 'pdf') return 'pdf';
  if (type.includes('word') || ['doc', 'docx'].includes(extension)) return 'word';
  if (type.includes('excel') || type.includes('spreadsheet') || ['xls', 'xlsx'].includes(extension)) return 'excel';
  if (type.includes('powerpoint') || type.includes('presentation') || ['ppt', 'pptx'].includes(extension)) return 'powerpoint';
  if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(extension)) return 'image';
  if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv'].includes(extension)) return 'video';
  if (['txt', 'csv', 'json', 'xml', 'html', 'css', 'js', 'ts'].includes(extension)) return 'text';
  
  return 'unknown';
};

export function DocumentViewer({
  fileUrl,
  fileName,
  fileType,
  onClose,
  onDownload,
  allowEdit = false,
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fileCategory = getFileCategory(fileType, fileName);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 10, 200));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 10, 50));
  const handleFullscreen = () => setIsFullscreen(!isFullscreen);

  // Rendu selon le type de fichier
  const renderViewer = () => {
    switch (fileCategory) {
      case 'pdf':
        return (
          <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Mode lecture seule</strong> - Les fichiers PDF ne peuvent être que consultés.
              </Typography>
            </Alert>
            <Box
              sx={{
                width: '100%',
                height: 'calc(100% - 70px)',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              <iframe
                src={`${fileUrl}#zoom=${zoom}`}
                width="100%"
                height="100%"
                style={{ border: 'none' }}
                title={fileName}
                onLoad={() => setIsLoading(false)}
              />
            </Box>
          </Box>
        );

      case 'word':
      case 'excel':
      case 'powerpoint':
        return (
          <Box sx={{ width: '100%', height: '100%' }}>
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 2 }}>
              <Tab icon={<Visibility />} label="Aperçu" />
              {allowEdit && <Tab icon={<Edit />} label="Éditer" />}
            </Tabs>

            {activeTab === 0 ? (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Mode aperçu</strong> - Utilisez Microsoft Office Online ou Google Docs pour l'édition.
                  </Typography>
                </Alert>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100vh - 300px)',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  <iframe
                    src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`}
                    width="100%"
                    height="100%"
                    style={{ border: 'none' }}
                    title={fileName}
                    onLoad={() => setIsLoading(false)}
                  />
                </Box>
              </Box>
            ) : (
              <Box>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Mode édition</strong> - Vous allez être redirigé vers l'éditeur en ligne.
                  </Typography>
                </Alert>
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Edit />}
                    onClick={() => window.open(`https://office.live.com/start/Word.aspx?omkt=fr-FR&ui=fr-FR&rs=FR&auth=2`, '_blank')}
                  >
                    Ouvrir dans {fileCategory === 'word' ? 'Word' : fileCategory === 'excel' ? 'Excel' : 'PowerPoint'} Online
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        );

      case 'image':
        return (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              bgcolor: 'grey.100',
              borderRadius: 1,
              overflow: 'hidden',
            }}
          >
            <img
              src={fileUrl}
              alt={fileName}
              style={{
                maxWidth: `${zoom}%`,
                maxHeight: `${zoom}%`,
                objectFit: 'contain',
              }}
              onLoad={() => setIsLoading(false)}
            />
          </Box>
        );

      case 'video':
        return (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              bgcolor: 'grey.900',
              borderRadius: 1,
            }}
          >
            <video
              src={fileUrl}
              controls
              style={{ maxWidth: '100%', maxHeight: '100%' }}
              onLoadedData={() => setIsLoading(false)}
            >
              Votre navigateur ne supporte pas la lecture de vidéos.
            </video>
          </Box>
        );

      case 'text':
        return (
          <Box sx={{ width: '100%', height: '100%' }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Fichier texte</strong> - Contenu affiché en lecture seule.
              </Typography>
            </Alert>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                height: 'calc(100% - 70px)',
                overflow: 'auto',
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                bgcolor: 'grey.50',
              }}
            >
              <iframe
                src={fileUrl}
                width="100%"
                height="100%"
                style={{ border: 'none' }}
                title={fileName}
                onLoad={() => setIsLoading(false)}
              />
            </Paper>
          </Box>
        );

      default:
        return (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <InsertDriveFile sx={{ fontSize: 64, color: 'grey.400' }} />
            <Typography variant="h6" color="text.secondary">
              Aperçu non disponible
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Ce type de fichier ne peut pas être visualisé directement.<br />
              Veuillez le télécharger pour l'ouvrir avec une application appropriée.
            </Typography>
            <Button variant="contained" startIcon={<Download />} onClick={onDownload}>
              Télécharger le fichier
            </Button>
          </Box>
        );
    }
  };

  const getFileIcon = () => {
    switch (fileCategory) {
      case 'pdf': return <PictureAsPdf sx={{ color: '#D02241' }} />;
      case 'word': return <Description sx={{ color: '#2B579A' }} />;
      case 'excel': return <Description sx={{ color: '#217346' }} />;
      case 'powerpoint': return <Description sx={{ color: '#D24726' }} />;
      case 'image': return <ImageIcon sx={{ color: '#099F69' }} />;
      case 'video': return <VideoLibrary sx={{ color: '#F68D2A' }} />;
      default: return <InsertDriveFile sx={{ color: '#77878F' }} />;
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        height: isFullscreen ? '100vh' : '70vh',
        display: 'flex',
        flexDirection: 'column',
        position: isFullscreen ? 'fixed' : 'relative',
        top: isFullscreen ? 0 : 'auto',
        left: isFullscreen ? 0 : 'auto',
        zIndex: isFullscreen ? 9999 : 'auto',
        bgcolor: 'background.paper',
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {getFileIcon()}
          <Box>
            <Typography variant="subtitle2" fontWeight={600}>
              {fileName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {fileType} • {fileCategory.toUpperCase()}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {['pdf', 'image'].includes(fileCategory) && (
            <>
              <Tooltip title="Zoom arrière">
                <IconButton size="small" onClick={handleZoomOut} disabled={zoom <= 50}>
                  <ZoomOut fontSize="small" />
                </IconButton>
              </Tooltip>
              <Typography variant="caption" sx={{ minWidth: 45, textAlign: 'center' }}>
                {zoom}%
              </Typography>
              <Tooltip title="Zoom avant">
                <IconButton size="small" onClick={handleZoomIn} disabled={zoom >= 200}>
                  <ZoomIn fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
          
          <Tooltip title="Télécharger">
            <IconButton size="small" onClick={onDownload}>
              <Download fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}>
            <IconButton size="small" onClick={handleFullscreen}>
              <Fullscreen fontSize="small" />
            </IconButton>
          </Tooltip>

          {onClose && (
            <Tooltip title="Fermer">
              <IconButton size="small" onClick={onClose}>
                <Close fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Viewer Content */}
      <Box sx={{ flex: 1, p: 2, overflow: 'auto', position: 'relative' }}>
        {isLoading && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              Chargement du document...
            </Typography>
          </Box>
        )}
        {renderViewer()}
      </Box>
    </Box>
  );
}
