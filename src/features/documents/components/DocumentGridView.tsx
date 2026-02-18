/**
 * Composant DocumentGridView - Affiche les documents en mode grille
 * Design professionnel inspiré de Google Drive
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Tooltip,
  alpha,
  Chip,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  InsertDriveFile as FileIcon,
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  Image as ImageIcon,
  VideoLibrary as VideoIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useDocuments } from '../hooks/useDocuments';

interface Document {
  id: string;
  fileName: string;
  fileSize?: number;
  mimeType?: string;
  mimieType?: string;
  category?: string;
  createdAt: string;
  isFavorite?: boolean;
  isNew?: boolean;
  isRead?: boolean;
  [key: string]: any;
}

/**
 * Détermine si un document doit être affiché comme "nouveau"
 * Utilise les propriétés isNew et isRead retournées par l'API
 */
function isNewDocument(doc: Document): boolean {
  return doc.isNew === true && doc.isRead === false;
}

interface DocumentGridViewProps {
  documents: Document[];
  isLoading?: boolean;
  onDocumentClick?: (document: Document) => void;
  onDocumentView?: (document: Document) => void;
  onDocumentDownload?: (document: Document) => void;
  onDocumentShare?: (document: Document) => void;
  onDocumentDelete?: (document: Document) => void;
  onToggleFavorite?: (document: Document) => void;
}

export const DocumentGridView: React.FC<DocumentGridViewProps> = ({
  documents,
  isLoading = false,
  onDocumentClick,
  onDocumentView,
  onDocumentDownload,
  onDocumentShare,
  onDocumentDelete,
  onToggleFavorite,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [starredItems, setStarredItems] = useState<Set<string>>(new Set());
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

  // Mutations pour la mise à jour optimiste
  const { markAsSeen, markDocumentAsRead } = useDocuments({});

  // État local pour les documents avec mise à jour optimiste
  const [optimizedDocuments, setOptimizedDocuments] = useState<Document[]>(documents);

  // Synchroniser avec les props documents
  useEffect(() => {
    setOptimizedDocuments(documents);
  }, [documents]);

  // Mise à jour optimiste locale d'un document
  const updateDocumentOptimistic = (docId: string, updates: Partial<Document>) => {
    setOptimizedDocuments(prevDocs => 
      prevDocs.map(doc => 
        doc.id === docId ? { ...doc, ...updates } : doc
      )
    );
  };

  // Fonction de gestion du clic avec mise à jour optimiste
  const handleDocumentClickWithOptimisticUpdate = async (doc: Document) => {
    // Appeler le callback original
    if (onDocumentClick) {
      onDocumentClick(doc);
    }
    if (onDocumentView) {
      onDocumentView(doc);
    }

    // Mise à jour optimiste immédiate
    if (doc.isNew) {
      updateDocumentOptimistic(doc.id, { isNew: false });
      
      // Appeler la mutation en arrière-plan
      try {
        await markAsSeen(doc.id);
        console.log("✅ DocumentGridView: Document marqué comme vu (optimiste + API)", doc);
      } catch (error) {
        console.error("❌ DocumentGridView: Erreur markAsSeen, rollback:", error);
        // Rollback en cas d'erreur
        updateDocumentOptimistic(doc.id, { isNew: true });
      }
    }

    if (!doc.isRead) {
      updateDocumentOptimistic(doc.id, { isRead: true });
      
      // Appeler la mutation en arrière-plan
      try {
        await markDocumentAsRead(doc.id);
        console.log("✅ DocumentGridView: Document marqué comme lu (optimiste + API)", doc);
      } catch (error) {
        console.error("❌ DocumentGridView: Erreur markDocumentAsRead, rollback:", error);
        // Rollback en cas d'erreur
        updateDocumentOptimistic(doc.id, { isRead: false });
      }
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, document: Document) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedDocument(document);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDocument(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const toggleStar = (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    const newStarred = new Set(starredItems);
    if (newStarred.has(docId)) {
      newStarred.delete(docId);
    } else {
      newStarred.add(docId);
    }
    setStarredItems(newStarred);
    
    const doc = documents.find(d => d.id === docId);
    if (doc && onToggleFavorite) {
      onToggleFavorite(doc);
    }
  };

  const getFileIcon = (mimeType?: string) => {
    const type = mimeType?.toLowerCase() || '';
    if (type.includes('pdf')) return <PdfIcon sx={{ fontSize: 32, color: '#E91E63' }} />;
    if (type.includes('image')) return <ImageIcon sx={{ fontSize: 32, color: '#099F69' }} />;
    if (type.includes('video')) return <VideoIcon sx={{ fontSize: 32, color: '#F68D2A' }} />;
    if (type.includes('word') || type.includes('document')) return <DocIcon sx={{ fontSize: 32, color: '#3385F0' }} />;
    return <FileIcon sx={{ fontSize: 32, color: '#77878F' }} />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
  };

  const getCategoryColor = (category?: string) => {
    const colors: Record<string, string> = {
      RAPPORT: '#3385F0',
      FACTURE: '#099F69',
      CONTRAT: '#F68D2A',
      COURRIER: '#A641FA',
      RH: '#0DA6D6',
      FINANCE: '#E91E63',
      JURIDIQUE: '#9C27B0',
      TECHNIQUE: '#FF5722',
      AUTRE: '#77878F',
    };
    return colors[category || 'AUTRE'] || '#77878F';
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          p: 2,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(auto-fill, minmax(160px, 1fr))',
            sm: 'repeat(auto-fill, minmax(200px, 1fr))',
            md: 'repeat(auto-fill, minmax(240px, 1fr))',
          },
          gap: 2,
        }}
      >
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
        ))}
      </Box>
    );
  }

  if (documents.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <FileIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Aucun document
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Les documents apparaîtront ici
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          p: 2,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(auto-fill, minmax(160px, 1fr))',
            sm: 'repeat(auto-fill, minmax(200px, 1fr))',
            md: 'repeat(auto-fill, minmax(240px, 1fr))',
          },
          gap: 2,
        }}
      >
        <AnimatePresence>
          {optimizedDocuments.map((doc) => {
            const isHovered = hoveredId === doc.id;
            const isStarred = starredItems.has(doc.id) || doc.isFavorite;

            return (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onHoverStart={() => setHoveredId(doc.id)}
                onHoverEnd={() => setHoveredId(null)}
              >
                <Card
                  sx={{
                    height: '100%',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: isHovered ? 'primary.main' : 'divider',
                    bgcolor: isNewDocument(doc)
                      ? 'rgba(51, 133, 240, 0.08)'
                      : 'background.paper',
                    borderLeft: isNewDocument(doc)
                      ? '4px solid #3385F0'
                      : '1px solid',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      transform: 'translateY(-2px)',
                    },
                    position: 'relative',
                  }}
                >
                  <Box
                    onClick={() => handleDocumentClickWithOptimisticUpdate(doc)}
                    sx={{
                      p: 2.5,
                      display: 'flex',
                      flexDirection: 'column',
                      height: 200,
                      cursor: 'pointer',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        mb: 2,
                      }}
                    >
                      <Box sx={{ position: 'relative' }}>
                        {isNewDocument(doc) && (
                          <Box
                            sx={{
                              position: 'absolute',
                              top: -8,
                              right: -8,
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: '#10B981',
                              zIndex: 1,
                            }}
                          />
                        )}
                        <Box
                          sx={{
                            width: 56,
                            height: 56,
                            borderRadius: 2,
                            bgcolor: alpha('#8B3A2F', 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {getFileIcon(doc.mimieType || doc.mimeType)}
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          gap: 0.5,
                          opacity: isHovered ? 1 : 0,
                          transition: 'opacity 0.2s',
                        }}
                      >
                        <Tooltip title={isStarred ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
                          <IconButton
                            size="small"
                            onClick={(e) => toggleStar(e, doc.id)}
                            sx={{
                              bgcolor: 'background.paper',
                              boxShadow: 1,
                              '&:hover': { bgcolor: 'background.paper' },
                            }}
                          >
                            {isStarred ? (
                              <StarIcon sx={{ fontSize: 18, color: '#FFA726' }} />
                            ) : (
                              <StarBorderIcon sx={{ fontSize: 18 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, doc)}
                          sx={{
                            bgcolor: 'background.paper',
                            boxShadow: 1,
                            '&:hover': { bgcolor: 'background.paper' },
                          }}
                        >
                          <MoreVertIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    </Box>

                    <Box sx={{ flex: 1, minHeight: 0 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: isNewDocument(doc) ? 700 : 600,
                          color: isNewDocument(doc) ? 'primary.main' : 'text.primary',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          lineHeight: 1.4,
                          mb: 1,
                        }}
                      >
                        {doc.fileName}
                      </Typography>

                      {doc.category && (
                        <Chip
                          label={doc.category}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '10px',
                            bgcolor: alpha(getCategoryColor(doc.category), 0.1),
                            color: getCategoryColor(doc.category),
                            fontWeight: 600,
                          }}
                        />
                      )}
                    </Box>

                    <Box sx={{ mt: 'auto', pt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          fontSize: '11px',
                        }}
                      >
                        {formatFileSize(doc.fileSize)}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          fontSize: '11px',
                        }}
                      >
                        {new Date(doc.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Box>

      {/* Menu contextuel */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            minWidth: 200,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            borderRadius: 2,
          },
        }}
      >
        {[
          onDocumentView && (
            <MenuItem key="view" onClick={() => handleAction(() => onDocumentView(selectedDocument!))}>
              <ListItemIcon>
                <ViewIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Voir</ListItemText>
            </MenuItem>
          ),
          onDocumentDownload && (
            <MenuItem key="download" onClick={() => handleAction(() => onDocumentDownload(selectedDocument!))}>
              <ListItemIcon>
                <DownloadIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Télécharger</ListItemText>
            </MenuItem>
          ),
          onDocumentShare && (
            <MenuItem key="share" onClick={() => handleAction(() => onDocumentShare(selectedDocument!))}>
              <ListItemIcon>
                <ShareIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Partager</ListItemText>
            </MenuItem>
          ),
          onDocumentDelete && (
            <MenuItem
              key="delete"
              onClick={() => handleAction(() => onDocumentDelete(selectedDocument!))}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Supprimer</ListItemText>
            </MenuItem>
          ),
        ]}
      </Menu>
    </>
  );
};

export default DocumentGridView;
