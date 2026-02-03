/**
 * MoveToFolderModal - Modal pour déplacer/ajouter des documents à un dossier
 * Design professionnel style Google Drive avec navigation arborescente
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Breadcrumbs,
  Link,
  CircularProgress,
  alpha,
  Divider,
  Chip,
  Paper,
  Collapse,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  Close,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  Home as HomeIcon,
  ChevronRight,
  CreateNewFolder,
  ArrowBack,
  Search,
  DriveFileMove,
  Check,
} from '@mui/icons-material';
import { Folder } from '@/types/folder';
import folderService from '@/services/folderService';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================
// TYPES
// ============================================

export interface DocumentToMove {
  id: string;
  fileName: string;
  mimeType?: string;
}

export interface MoveToFolderModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (targetFolderId: string | null, documents: DocumentToMove[]) => Promise<void>;
  documents: DocumentToMove[];
  currentFolderId?: string | null;
  mode?: 'move' | 'copy' | 'add';
  title?: string;
}

// ============================================
// COMPONENT
// ============================================

export const MoveToFolderModal: React.FC<MoveToFolderModalProps> = ({
  open,
  onClose,
  onConfirm,
  documents,
  currentFolderId = null,
  mode = 'move',
  title,
}) => {
  
  // State
  const [folders, setFolders] = useState<Folder[]>([]);
  const [allFolders, setAllFolders] = useState<Folder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [currentNavFolderId, setCurrentNavFolderId] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<Folder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Charger tous les dossiers au montage
  const loadFolders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await folderService.getAllFolders();
      setAllFolders(response.data);
      
      // Filtrer pour afficher les dossiers racines
      const rootFolders = response.data.filter(f => !f.parent);
      setFolders(rootFolders);
    } catch (err: any) {
      setError('Erreur lors du chargement des dossiers');
      console.error('Error loading folders:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Naviguer dans un dossier
  const navigateToFolder = useCallback(async (folderId: string | null) => {
    setIsLoading(true);
    setCurrentNavFolderId(folderId);
    setSelectedFolderId(folderId);

    try {
      if (folderId) {
        // Charger les sous-dossiers
        const childFolders = allFolders.filter(f => f.parent?.id === folderId);
        setFolders(childFolders);

        // Construire le fil d'Ariane
        const newBreadcrumbs: Folder[] = [];
        let currentId: string | null = folderId;
        
        while (currentId) {
          const folder = allFolders.find(f => f.id === currentId);
          if (folder) {
            newBreadcrumbs.unshift(folder);
            currentId = folder.parent?.id || null;
          } else {
            break;
          }
        }
        setBreadcrumbs(newBreadcrumbs);
      } else {
        // Retour à la racine
        const rootFolders = allFolders.filter(f => !f.parent);
        setFolders(rootFolders);
        setBreadcrumbs([]);
      }
    } finally {
      setIsLoading(false);
    }
  }, [allFolders]);

  // Créer un nouveau dossier
  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    setIsProcessing(true);
    try {
      const response = await folderService.createFolder({
        name: newFolderName.trim(),
        parentId: currentNavFolderId || undefined,
      });

      // Recharger les dossiers
      await loadFolders();
      
      // Sélectionner le nouveau dossier
      setSelectedFolderId(response.data.id);
      setNewFolderName('');
      setShowCreateFolder(false);
    } catch (err: any) {
      setError('Erreur lors de la création du dossier');
    } finally {
      setIsProcessing(false);
    }
  };

  // Confirmer le déplacement
  const handleConfirm = async () => {
    setIsProcessing(true);
    setError(null);
    
    try {
      await onConfirm(selectedFolderId, documents);
      // La fermeture de la modale est gérée par le parent après succès
    } catch (err: any) {
      setError(err.message || 'Erreur lors du déplacement');
      setIsProcessing(false);
    }
  };

  // Effet pour charger les dossiers à l'ouverture
  useEffect(() => {
    if (open) {
      loadFolders();
      setSelectedFolderId(null);
      setCurrentNavFolderId(null);
      setBreadcrumbs([]);
      setSearchQuery('');
      setShowCreateFolder(false);
      setError(null);
    }
  }, [open, loadFolders]);

  // Effet pour recharger après avoir chargé tous les dossiers
  useEffect(() => {
    if (allFolders.length > 0 && currentNavFolderId) {
      navigateToFolder(currentNavFolderId);
    }
  }, [allFolders]);

  // Filtrer les dossiers par recherche
  const filteredFolders = searchQuery
    ? allFolders.filter(f => 
        f.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : folders;

  // Titre dynamique
  const modalTitle = title || (
    mode === 'move' ? 'Déplacer vers' :
    mode === 'copy' ? 'Copier vers' : 'Ajouter au dossier'
  );

  // Vérifier si le dossier cible est valide (pas le dossier actuel)
  const isValidTarget = selectedFolderId !== currentFolderId;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: '80vh',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <DriveFileMove sx={{ color: 'primary.main' }} />
          <Typography variant="h6" fontWeight={600}>
            {modalTitle}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" disabled={isProcessing}>
          <Close />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ p: 0 }}>
        {/* Documents sélectionnés */}
        <Box sx={{ px: 3, py: 2, bgcolor: 'grey.50' }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {documents.length} élément{documents.length > 1 ? 's' : ''} sélectionné{documents.length > 1 ? 's' : ''}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {documents.slice(0, 3).map((doc) => (
              <Chip
                key={doc.id}
                label={doc.fileName}
                size="small"
                variant="outlined"
                sx={{ maxWidth: 150 }}
              />
            ))}
            {documents.length > 3 && (
              <Chip
                label={`+${documents.length - 3} autres`}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
          </Box>
        </Box>

        <Divider />

        {/* Barre de recherche */}
        <Box sx={{ px: 3, py: 1.5 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Rechercher un dossier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: 'grey.50',
              },
            }}
          />
        </Box>

        {/* Fil d'Ariane */}
        {!searchQuery && (
          <Box sx={{ px: 3, py: 1 }}>
            <Breadcrumbs
              separator={<ChevronRight fontSize="small" />}
              sx={{ fontSize: '14px' }}
            >
              <Link
                component="button"
                underline="hover"
                color={currentNavFolderId ? 'inherit' : 'primary'}
                onClick={() => navigateToFolder(null)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  cursor: 'pointer',
                  fontWeight: !currentNavFolderId ? 600 : 400,
                }}
              >
                <HomeIcon fontSize="small" />
                Mon espace
              </Link>
              {breadcrumbs.map((folder, index) => (
                <Link
                  key={folder.id}
                  component="button"
                  underline="hover"
                  color={index === breadcrumbs.length - 1 ? 'primary' : 'inherit'}
                  onClick={() => navigateToFolder(folder.id)}
                  sx={{
                    cursor: 'pointer',
                    fontWeight: index === breadcrumbs.length - 1 ? 600 : 400,
                  }}
                >
                  {folder.name}
                </Link>
              ))}
            </Breadcrumbs>
          </Box>
        )}

        <Divider />

        {/* Liste des dossiers */}
        <Box sx={{ minHeight: 250, maxHeight: 350, overflow: 'auto' }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
              <CircularProgress size={32} />
            </Box>
          ) : filteredFolders.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                py: 6,
                color: 'text.secondary',
              }}
            >
              <FolderOpenIcon sx={{ fontSize: 48, opacity: 0.3, mb: 1 }} />
              <Typography variant="body2">
                {searchQuery ? 'Aucun dossier trouvé' : 'Aucun sous-dossier'}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {/* Option pour la racine (si on n'est pas déjà à la racine) */}
              {currentNavFolderId && !searchQuery && (
                <>
                  <ListItem disablePadding>
                    <ListItemButton
                      selected={selectedFolderId === null}
                      disabled={isProcessing}
                      onClick={() => setSelectedFolderId(null)}
                      sx={{
                        py: 1.5,
                        px: 3,
                        opacity: isProcessing ? 0.6 : 1,
                        '&.Mui-selected': {
                          bgcolor: alpha('#2196F3', 0.08),
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <ArrowBack fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary="Racine (Mon espace)"
                        primaryTypographyProps={{ fontSize: '14px' }}
                      />
                      {selectedFolderId === null && (
                        <Check color="primary" fontSize="small" />
                      )}
                    </ListItemButton>
                  </ListItem>
                  <Divider />
                </>
              )}

              {/* Liste des dossiers */}
              <AnimatePresence mode="wait">
                {filteredFolders.map((folder, index) => {
                  const isCurrentFolder = folder.id === currentFolderId;
                  const isSelected = folder.id === selectedFolderId;
                  const hasChildren = allFolders.some(f => f.parent?.id === folder.id);

                  return (
                    <motion.div
                      key={folder.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <ListItem
                        disablePadding
                        secondaryAction={
                          hasChildren && !searchQuery ? (
                            <IconButton
                              edge="end"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateToFolder(folder.id);
                              }}
                            >
                              <ChevronRight />
                            </IconButton>
                          ) : null
                        }
                      >
                        <ListItemButton
                          selected={isSelected}
                          disabled={isCurrentFolder || isProcessing}
                          onClick={() => setSelectedFolderId(folder.id)}
                          onDoubleClick={() => navigateToFolder(folder.id)}
                          sx={{
                            py: 1.5,
                            px: 3,
                            opacity: isCurrentFolder ? 0.5 : (isProcessing ? 0.6 : 1),
                            '&.Mui-selected': {
                              bgcolor: alpha('#2196F3', 0.08),
                            },
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <FolderIcon
                              sx={{
                                color: isSelected ? 'primary.main' : '#FFA726',
                              }}
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={folder.name}
                            secondary={isCurrentFolder ? 'Emplacement actuel' : undefined}
                            primaryTypographyProps={{
                              fontSize: '14px',
                              fontWeight: isSelected ? 600 : 400,
                            }}
                            secondaryTypographyProps={{
                              fontSize: '12px',
                            }}
                          />
                          {isSelected && !isCurrentFolder && (
                            <Check color="primary" fontSize="small" />
                          )}
                        </ListItemButton>
                      </ListItem>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </List>
          )}
        </Box>

        {/* Créer un nouveau dossier */}
        <Divider />
        <Box sx={{ px: 3, py: 2 }}>
          <Collapse in={showCreateFolder}>
            <Box sx={{ mb: 2 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Nom du nouveau dossier"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
                disabled={isProcessing}
                autoFocus
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        size="small"
                        onClick={handleCreateFolder}
                        disabled={!newFolderName.trim() || isProcessing}
                      >
                        Créer
                      </Button>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Collapse>
          
          <Button
            startIcon={<CreateNewFolder />}
            onClick={() => setShowCreateFolder(!showCreateFolder)}
            disabled={isProcessing}
            sx={{ textTransform: 'none' }}
          >
            {showCreateFolder ? 'Annuler' : 'Nouveau dossier'}
          </Button>
        </Box>

        {/* Message d'erreur */}
        {error && (
          <Box sx={{ px: 3, pb: 2 }}>
            <Paper
              sx={{
                p: 1.5,
                bgcolor: alpha('#f44336', 0.1),
                border: '1px solid',
                borderColor: 'error.light',
                borderRadius: 1,
              }}
            >
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            </Paper>
          </Box>
        )}
      </DialogContent>

      <Divider />

      {/* Actions */}
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isProcessing}>
          Annuler
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!isValidTarget || isProcessing}
          startIcon={isProcessing ? <CircularProgress size={16} color="inherit" /> : <DriveFileMove />}
        >
          {isProcessing ? 'Déplacement...' : (
            mode === 'move' ? 'Déplacer ici' :
            mode === 'copy' ? 'Copier ici' : 'Ajouter ici'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MoveToFolderModal;
