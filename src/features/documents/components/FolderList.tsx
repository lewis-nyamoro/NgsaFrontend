/**
 * Composant pour afficher la liste des dossiers avec navigation
 */

import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Skeleton,
} from '@mui/material';
import {
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  DriveFileMove as MoveIcon,
  Info as InfoIcon,
  CreateNewFolder as SubFolderIcon,
} from '@mui/icons-material';
import { Folder } from '@/types/folder';
import { motion } from 'framer-motion';

interface FolderListProps {
  folders: Folder[];
  isLoading?: boolean;
  onFolderClick: (folder: Folder) => void;
  onEdit?: (folder: Folder) => void;
  onDelete?: (folder: Folder) => void;
  onCreateSubFolder?: (parentFolder: Folder) => void;
  onMove?: (folder: Folder) => void;
  viewMode?: 'grid' | 'list';
}

export const FolderList: React.FC<FolderListProps> = ({
  folders,
  isLoading = false,
  onFolderClick,
  onEdit,
  onDelete,
  onCreateSubFolder,
  onMove,
  viewMode = 'grid',
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [selectedFolder, setSelectedFolder] = React.useState<Folder | null>(null);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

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

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: viewMode === 'grid' 
            ? { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(5, 1fr)' }
            : '1fr',
          gap: 2,
          p: 2,
        }}
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            height={viewMode === 'grid' ? 140 : 80}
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
          py: 8,
          color: 'text.secondary',
        }}
      >
        <FolderIcon sx={{ fontSize: 64, opacity: 0.3, mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Aucun dossier
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Créez votre premier dossier pour organiser vos documents
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: viewMode === 'grid'
            ? { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(5, 1fr)' }
            : '1fr',
          gap: 2,
          p: 2,
        }}
      >
        {folders.map((folder) => (
          <motion.div
            key={folder.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            whileHover={{ y: -4 }}
            onHoverStart={() => setHoveredId(folder.id)}
            onHoverEnd={() => setHoveredId(null)}
          >
            <Card
              onClick={() => onFolderClick(folder)}
              sx={{
                cursor: 'pointer',
                height: viewMode === 'grid' ? 140 : 80,
                transition: 'all 0.2s ease',
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': {
                  borderColor: 'primary.main',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                },
              }}
            >
              <CardContent
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: viewMode === 'grid' ? 'column' : 'row',
                  alignItems: viewMode === 'grid' ? 'flex-start' : 'center',
                  justifyContent: 'space-between',
                  p: 2,
                  '&:last-child': { pb: 2 },
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    flex: 1,
                    width: '100%',
                  }}
                >
                  {/* Icône du dossier */}
                  <Box
                    sx={{
                      width: viewMode === 'grid' ? 48 : 40,
                      height: viewMode === 'grid' ? 48 : 40,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #F68D2A 0%, #F59E0B 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {hoveredId === folder.id ? (
                      <FolderOpenIcon sx={{ color: 'white', fontSize: viewMode === 'grid' ? 28 : 24 }} />
                    ) : (
                      <FolderIcon sx={{ color: 'white', fontSize: viewMode === 'grid' ? 28 : 24 }} />
                    )}
                  </Box>

                  {/* Informations du dossier */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant={viewMode === 'grid' ? 'subtitle1' : 'body1'}
                      sx={{
                        fontWeight: 600,
                        color: 'text.primary',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {folder.name}
                    </Typography>
                    {viewMode === 'grid' && folder.description && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mt: 0.5,
                        }}
                      >
                        {folder.description}
                      </Typography>
                    )}
                    {folder.department && (
                      <Chip
                        label={folder.department.code}
                        size="small"
                        sx={{
                          mt: 0.5,
                          height: 20,
                          fontSize: '11px',
                          bgcolor: 'primary.light',
                          color: 'primary.dark',
                        }}
                      />
                    )}
                  </Box>

                  {/* Menu actions */}
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, folder)}
                    sx={{
                      opacity: hoveredId === folder.id ? 1 : 0,
                      transition: 'opacity 0.2s',
                    }}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* Métadonnées (mode grille uniquement) */}
                {viewMode === 'grid' && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      mt: 'auto',
                      pt: 1,
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {new Date(folder.createdAt).toLocaleDateString('fr-FR')}
                    </Typography>
                    {folder.parent && (
                      <Tooltip title={`Dans: ${folder.parent.name}`}>
                        <Chip
                          icon={<FolderIcon sx={{ fontSize: 14 }} />}
                          label={folder.parent.name}
                          size="small"
                          variant="outlined"
                          sx={{
                            height: 20,
                            fontSize: '10px',
                            maxWidth: 100,
                            '& .MuiChip-label': {
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            },
                          }}
                        />
                      </Tooltip>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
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
            <ListItemText>Modifier</ListItemText>
          </MenuItem>
        )}
        {onMove && (
          <MenuItem onClick={() => handleAction(() => onMove(selectedFolder!))}>
            <ListItemIcon>
              <MoveIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Déplacer</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <InfoIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Détails</ListItemText>
        </MenuItem>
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

export default FolderList;
