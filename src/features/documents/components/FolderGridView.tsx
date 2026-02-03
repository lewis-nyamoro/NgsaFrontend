/**
 * Composant FolderGridView - Inspiré de Google Drive
 * Design professionnel et moderne pour l'affichage des dossiers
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
} from '@mui/icons-material';
import { Folder } from '@/types/folder';
import { motion, AnimatePresence } from 'framer-motion';

interface FolderGridViewProps {
  folders: Folder[];
  isLoading?: boolean;
  onFolderClick: (folder: Folder) => void;
  onEdit?: (folder: Folder) => void;
  onDelete?: (folder: Folder) => void;
  onCreateSubFolder?: (parentFolder: Folder) => void;
}

export const FolderGridView: React.FC<FolderGridViewProps> = ({
  folders,
  isLoading = false,
  onFolderClick,
  onEdit,
  onDelete,
  onCreateSubFolder,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [starredFolders, setStarredFolders] = useState<Set<string>>(new Set());

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, folder: Folder) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedFolder(folder);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFolder(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const toggleStar = (event: React.MouseEvent, folderId: string) => {
    event.stopPropagation();
    setStarredFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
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

  if (folders.length === 0) {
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
          Aucun dossier
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Créez votre premier dossier pour commencer
        </Typography>
      </Box>
    );
  }

  return (
    <>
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
        <AnimatePresence>
          {folders.map((folder) => {
            const isHovered = hoveredId === folder.id;
            const isStarred = starredFolders.has(folder.id);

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
                  }}
                >
                  <CardActionArea
                    onClick={() => onFolderClick(folder)}
                    sx={{ height: '100%' }}
                  >
                    <Box
                      sx={{
                        p: 2.5,
                        display: 'flex',
                        flexDirection: 'column',
                        height: 180,
                      }}
                    >
                      {/* Header avec icône et actions */}
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          mb: 2,
                        }}
                      >
                        {/* Icône du dossier */}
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

                        {/* Actions */}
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
                            onClick={(e) => handleMenuOpen(e, folder)}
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

                      {/* Nom du dossier */}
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
                        
                        {/* Badge département sous le nom */}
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

                      {/* Métadonnées en bas */}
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
                  </CardActionArea>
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
        {onCreateSubFolder && (
          <MenuItem onClick={() => handleAction(() => onCreateSubFolder(selectedFolder!))}>
            <ListItemIcon>
              <SubFolderIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Créer un sous-dossier</ListItemText>
          </MenuItem>
        )}
        {onEdit && (
          <MenuItem onClick={() => handleAction(() => onEdit(selectedFolder!))}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Renommer</ListItemText>
          </MenuItem>
        )}
        {onDelete && (
          <MenuItem
            onClick={() => handleAction(() => onDelete(selectedFolder!))}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Supprimer</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </>
  );
};

export default FolderGridView;
