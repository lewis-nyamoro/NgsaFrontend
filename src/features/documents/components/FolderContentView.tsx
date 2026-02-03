/**
 * Composant FolderContentView - Affiche les dossiers ET les documents ensemble
 * Design professionnel inspiré de Google Drive
 */

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardActionArea,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Tooltip,
  alpha,
  Divider,
} from '@mui/material';
import {
  Folder as FolderIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CreateNewFolder as SubFolderIcon,
  FolderOpen as FolderOpenIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  InsertDriveFile as FileIcon,
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  Image as ImageIcon,
  VideoLibrary as VideoIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  DriveFileMove as MoveIcon,
  CreateNewFolder as AddToFolderIcon,
  RemoveCircleOutline as RemoveFromFolderIcon,
} from '@mui/icons-material';
import { Folder } from '@/types/folder';
import { motion, AnimatePresence } from 'framer-motion';

interface FolderContentViewProps {
  folders: Folder[];
  documents: any[];
  isLoading?: boolean;
  onFolderClick: (folder: Folder) => void;
  onDocumentClick?: (document: any) => void;
  onFolderEdit?: (folder: Folder) => void;
  onFolderDelete?: (folder: Folder) => void;
  onCreateSubFolder?: (parentFolder: Folder) => void;
  onDocumentDownload?: (document: any) => void;
  onDocumentShare?: (document: any) => void;
  onDocumentDelete?: (document: any) => void;
  onDocumentMove?: (document: any) => void;
  onDocumentAddToFolder?: (document: any) => void;
  onDocumentRemoveFromFolder?: (document: any) => void;
  onFolderDrop?: (document: any, targetFolder: Folder) => void;
}

const getFileIcon = (mimeType: string) => {
  if (mimeType?.includes('pdf')) return <PdfIcon sx={{ fontSize: 32, color: '#E91E63' }} />;
  if (mimeType?.includes('image')) return <ImageIcon sx={{ fontSize: 32, color: '#4CAF50' }} />;
  if (mimeType?.includes('video')) return <VideoIcon sx={{ fontSize: 32, color: '#FF9800' }} />;
  if (mimeType?.includes('word') || mimeType?.includes('document')) return <DocIcon sx={{ fontSize: 32, color: '#2196F3' }} />;
  return <FileIcon sx={{ fontSize: 32, color: '#757575' }} />;
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export const FolderContentView: React.FC<FolderContentViewProps> = ({
  folders,
  documents,
  isLoading = false,
  onFolderClick,
  onDocumentClick,
  onFolderEdit,
  onFolderDelete,
  onCreateSubFolder,
  onDocumentDownload,
  onDocumentShare,
  onDocumentDelete,
  onDocumentMove,
  onDocumentAddToFolder,
  onDocumentRemoveFromFolder,
  onFolderDrop,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [itemType, setItemType] = useState<'folder' | 'document'>('folder');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [starredItems, setStarredItems] = useState<Set<string>>(new Set());

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, item: any, type: 'folder' | 'document') => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedItem(item);
    setItemType(type);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedItem(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const toggleStar = (event: React.MouseEvent, itemId: string) => {
    event.stopPropagation();
    setStarredItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(auto-fill, minmax(160px, 1fr))',
            sm: 'repeat(auto-fill, minmax(200px, 1fr))',
            md: 'repeat(auto-fill, minmax(240px, 1fr))',
          },
          gap: 2,
          p: 3,
        }}
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            height={180}
            sx={{ borderRadius: 2 }}
          />
        ))}
      </Box>
    );
  }

  if (folders.length === 0 && documents.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 12,
          color: 'text.secondary',
        }}
      >
        <FolderOpenIcon sx={{ fontSize: 80, opacity: 0.2, mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Ce dossier est vide
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Ajoutez des dossiers ou des documents pour commencer
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ p: 3 }}>
        {/* Section Dossiers */}
        {folders.length > 0 && (
          <Box sx={{ mb: documents.length > 0 ? 4 : 0 }}>
            <Typography
              variant="subtitle2"
              sx={{
                color: 'text.secondary',
                fontWeight: 600,
                mb: 2,
                textTransform: 'uppercase',
                fontSize: '12px',
                letterSpacing: '0.5px',
              }}
            >
              Dossiers ({folders.length})
            </Typography>
            <Box
              sx={{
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
                {folders.map((folder) => {
                  const isHovered = hoveredId === folder.id;
                  const isStarred = starredItems.has(folder.id);

                  return (
                    <motion.div
                      key={folder.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                      onHoverStart={() => setHoveredId(folder.id)}
                      onHoverEnd={() => setHoveredId(null)}
                    >
                      <Card
                        sx={{
                          height: '100%',
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: isHovered ? 'primary.main' : 'divider',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            transform: 'translateY(-2px)',
                          },
                          position: 'relative',
                        }}
                      >
                        <Box
                          onClick={() => onFolderClick(folder)}
                          sx={{
                            p: 2.5,
                            display: 'flex',
                            flexDirection: 'column',
                            height: 180,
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
                            <Box
                              sx={{
                                width: 56,
                                height: 56,
                                borderRadius: 2,
                                background: isHovered
                                  ? 'linear-gradient(135deg, #FFA726 0%, #FB8C00 100%)'
                                  : 'linear-gradient(135deg, #FFB74D 0%, #FFA726 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                                boxShadow: isHovered
                                  ? '0 4px 12px rgba(255, 167, 38, 0.3)'
                                  : 'none',
                              }}
                            >
                              {isHovered ? (
                                <FolderOpenIcon sx={{ color: 'white', fontSize: 32 }} />
                              ) : (
                                <FolderIcon sx={{ color: 'white', fontSize: 32 }} />
                              )}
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
                                  onClick={(e) => toggleStar(e, folder.id)}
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
                                onClick={(e) => handleMenuOpen(e, folder, 'folder')}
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
                                  fontWeight: 600,
                                  color: 'text.primary',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  lineHeight: 1.4,
                                  mb: 0.5,
                                }}
                              >
                                {folder.name}
                              </Typography>
                              
                              {folder.department && (
                                <Box
                                  sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: 0.5,
                                    bgcolor: alpha('#FFA726', 0.1),
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: '#F57C00',
                                      fontWeight: 600,
                                      fontSize: '10px',
                                    }}
                                  >
                                    {folder.department.code}
                                  </Typography>
                                </Box>
                              )}
                            </Box>

                            <Box sx={{ mt: 'auto', pt: 1 }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: 'text.secondary',
                                  display: 'block',
                                  fontSize: '11px',
                                }}
                              >
                                {new Date(folder.createdAt).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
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
          </Box>
        )}

        {/* Séparateur */}
        {folders.length > 0 && documents.length > 0 && (
          <Divider sx={{ my: 3 }} />
        )}

        {/* Section Documents */}
        {documents.length > 0 && (
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                color: 'text.secondary',
                fontWeight: 600,
                mb: 2,
                textTransform: 'uppercase',
                fontSize: '12px',
                letterSpacing: '0.5px',
              }}
            >
              Documents ({documents.length})
            </Typography>
            <Box
              sx={{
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
                {documents.map((doc) => {
                  const isHovered = hoveredId === doc.id;
                  const isStarred = starredItems.has(doc.id);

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
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            transform: 'translateY(-2px)',
                          },
                          position: 'relative',
                        }}
                      >
                        <Box
                          onClick={() => onDocumentClick?.(doc)}
                          sx={{ cursor: 'pointer' }}
                        >
                          <Box
                            sx={{
                              p: 2.5,
                              display: 'flex',
                              flexDirection: 'column',
                              height: 180,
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
                              <Box
                                sx={{
                                  width: 56,
                                  height: 56,
                                  borderRadius: 2,
                                  bgcolor: alpha('#2196F3', 0.1),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {getFileIcon(doc.mimieType || doc.mimeType)}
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
                                  onClick={(e) => handleMenuOpen(e, doc, 'document')}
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
                                  fontWeight: 600,
                                  color: 'text.primary',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  lineHeight: 1.4,
                                  mb: 0.5,
                                }}
                              >
                                {doc.fileName}
                              </Typography>
                            </Box>

                            <Box sx={{ mt: 'auto', pt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: 'text.secondary',
                                  fontSize: '11px',
                                }}
                              >
                                {formatFileSize(doc.fileSize || 0)}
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
                        </Box>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </Box>
          </Box>
        )}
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
        {itemType === 'folder' ? [
          onCreateSubFolder && (
            <MenuItem key="create-subfolder" onClick={() => handleAction(() => onCreateSubFolder(selectedItem))}>
              <ListItemIcon>
                <SubFolderIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Créer un sous-dossier</ListItemText>
            </MenuItem>
          ),
          onFolderEdit && (
            <MenuItem key="edit" onClick={() => handleAction(() => onFolderEdit(selectedItem))}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Renommer</ListItemText>
            </MenuItem>
          ),
          onFolderDelete && (
            <MenuItem
              key="delete"
              onClick={() => handleAction(() => onFolderDelete(selectedItem))}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Supprimer</ListItemText>
            </MenuItem>
          ),
        ] : [
          onDocumentDownload && (
            <MenuItem key="download" onClick={() => handleAction(() => onDocumentDownload(selectedItem))}>
              <ListItemIcon>
                <DownloadIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Télécharger</ListItemText>
            </MenuItem>
          ),
          onDocumentShare && (
            <MenuItem key="share" onClick={() => handleAction(() => onDocumentShare(selectedItem))}>
              <ListItemIcon>
                <ShareIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Partager</ListItemText>
            </MenuItem>
          ),
          onDocumentMove && (
            <MenuItem key="move" onClick={() => handleAction(() => onDocumentMove(selectedItem))}>
              <ListItemIcon>
                <MoveIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Déplacer vers...</ListItemText>
            </MenuItem>
          ),
          onDocumentAddToFolder && (
            <MenuItem key="add-to-folder" onClick={() => handleAction(() => onDocumentAddToFolder(selectedItem))}>
              <ListItemIcon>
                <AddToFolderIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Ajouter à un dossier</ListItemText>
            </MenuItem>
          ),
          onDocumentRemoveFromFolder && (
            <MenuItem key="remove-from-folder" onClick={() => handleAction(() => onDocumentRemoveFromFolder(selectedItem))}>
              <ListItemIcon>
                <RemoveFromFolderIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Retirer du dossier</ListItemText>
            </MenuItem>
          ),
          onDocumentDelete && (
            <MenuItem
              key="delete"
              onClick={() => handleAction(() => onDocumentDelete(selectedItem))}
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

export default FolderContentView;
