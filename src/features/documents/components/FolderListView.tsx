/**
 * Composant FolderListView - Affichage en liste des dossiers et documents
 * Design professionnel avec lignes compactes
 */

import React, { useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Checkbox,
  Tooltip,
  alpha,
  Skeleton,
} from '@mui/material';
import {
  Folder as FolderIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CreateNewFolder as SubFolderIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  InsertDriveFile as FileIcon,
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  Image as ImageIcon,
  VideoLibrary as VideoIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  FolderOpen as FolderOpenIcon,
  DriveFileMove as MoveIcon,
  ContentCopy as CopyIcon,
  FolderCopy as AddToFolderIcon,
  RemoveCircleOutline as RemoveFromFolderIcon,
} from '@mui/icons-material';
import { Folder } from '@/types/folder';
import { useAppSelector } from '@/store/hooks';

interface FolderListViewProps {
  folders: Folder[];
  documents: any[];
  isLoading?: boolean;
  currentFolderId?: string | null;
  onFolderClick: (folder: Folder) => void;
  onDocumentClick?: (document: any) => void;
  onFolderEdit?: (folder: Folder) => void;
  onFolderDelete?: (folder: Folder) => void;
  onCreateSubFolder?: (parentFolder: Folder) => void;
  onDocumentDownload?: (document: any) => void;
  onDocumentShare?: (document: any) => void;
  onDocumentDelete?: (document: any) => void;
  // Nouvelles options pour la gestion des documents
  onDocumentMove?: (document: any) => void;
  onDocumentAddToFolder?: (document: any) => void;
  onDocumentRemoveFromFolder?: (document: any) => void;
  onFolderDrop?: (document: any, targetFolder: Folder) => void;
  // Sélection multiple
  selectedDocuments?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  onMoveSelected?: () => void;
}

const getFileIcon = (mimeType: string, size: number = 24) => {
  const iconSx = { mr: 1.5, fontSize: size };
  if (mimeType?.includes('pdf')) return <PdfIcon sx={{ ...iconSx, color: '#E91E63' }} />;
  if (mimeType?.includes('image')) return <ImageIcon sx={{ ...iconSx, color: '#4CAF50' }} />;
  if (mimeType?.includes('video')) return <VideoIcon sx={{ ...iconSx, color: '#FF9800' }} />;
  if (mimeType?.includes('word') || mimeType?.includes('document')) return <DocIcon sx={{ ...iconSx, color: '#2196F3' }} />;
  return <FileIcon sx={{ ...iconSx, color: '#757575' }} />;
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export const FolderListView: React.FC<FolderListViewProps> = ({
  folders,
  documents,
  isLoading = false,
  currentFolderId,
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
  selectedDocuments = [],
  onSelectionChange,
  onMoveSelected,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [itemType, setItemType] = useState<'folder' | 'document'>('folder');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [starredItems, setStarredItems] = useState<Set<string>>(new Set());
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
  const [draggingDocId, setDraggingDocId] = useState<string | null>(null);

  const currentUser = useAppSelector((state) => state.auth.user);

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, document: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'document',
      id: document.id,
      fileName: document.fileName,
    }));
    e.dataTransfer.effectAllowed = 'move';
    setDraggingDocId(document.id);
  };

  const handleDragEnd = () => {
    setDraggingDocId(null);
    setDragOverFolderId(null);
  };

  const handleFolderDragOver = (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFolderId(folderId);
  };

  const handleFolderDragLeave = () => {
    setDragOverFolderId(null);
  };

  const handleFolderDrop = (e: React.DragEvent, targetFolder: Folder) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverFolderId(null);
    setDraggingDocId(null);

    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.type === 'document' && onFolderDrop) {
        onFolderDrop(data, targetFolder);
      }
    } catch (err) {
      console.error('Error parsing drag data:', err);
    }
  };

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

  const toggleSelect = (event: React.MouseEvent, itemId: string) => {
    event.stopPropagation();
    setSelectedItems(prev => {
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
      <Box sx={{ p: 2 }}>
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} height={60} sx={{ mb: 1 }} />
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

  const allItems = [
    ...folders.map(f => ({ ...f, type: 'folder' as const })),
    ...documents.map(d => ({ ...d, type: 'document' as const })),
  ];

  return (
    <>
      <TableContainer>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={{ width: 48 }}>
                <Checkbox size="small" />
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '13px' }}>
                Nom
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '13px', width: 150 }}>
                Propriétaire
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '13px', width: 180 }}>
                Dernière modification
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '13px', width: 120 }}>
                Taille
              </TableCell>
              <TableCell sx={{ width: 100 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {allItems.map((item) => {
              const isFolder = item.type === 'folder';
              const isHovered = hoveredId === item.id;
              const isStarred = starredItems.has(item.id);
              const isSelected = selectedItems.has(item.id);
              const isDragOver = isFolder && dragOverFolderId === item.id;
              const isDragging = !isFolder && draggingDocId === item.id;

              return (
                <TableRow
                  key={item.id}
                  hover
                  selected={isSelected}
                  draggable={!isFolder}
                  onDragStart={!isFolder ? (e) => handleDragStart(e, item) : undefined}
                  onDragEnd={!isFolder ? handleDragEnd : undefined}
                  onDragOver={isFolder ? (e) => handleFolderDragOver(e, item.id) : undefined}
                  onDragLeave={isFolder ? handleFolderDragLeave : undefined}
                  onDrop={isFolder ? (e) => handleFolderDrop(e, item as Folder) : undefined}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => isFolder ? onFolderClick(item as Folder) : onDocumentClick?.(item)}
                  sx={{
                    cursor: isFolder ? 'pointer' : 'grab',
                    '&:hover': {
                      bgcolor: alpha('#2196F3', 0.04),
                    },
                    transition: 'all 0.2s',
                    opacity: isDragging ? 0.5 : 1,
                    ...(isDragOver && {
                      bgcolor: alpha('#4CAF50', 0.15),
                      border: '2px dashed',
                      borderColor: 'success.main',
                    }),
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={isSelected}
                      onClick={(e) => toggleSelect(e, item.id)}
                    />
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {isFolder ? (
                        <FolderIcon
                          sx={{
                            mr: 1.5,
                            fontSize: 24,
                            color: '#FFA726',
                          }}
                        />
                      ) : (
                        getFileIcon(item.mimieType || item.mimeType)
                      )}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            color: 'text.primary',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {isFolder ? item.name : item.fileName}
                        </Typography>
                        {isFolder && item.department && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: '#F57C00',
                              fontWeight: 600,
                              fontSize: '11px',
                              bgcolor: alpha('#FFA726', 0.1),
                              px: 0.75,
                              py: 0.25,
                              borderRadius: 0.5,
                              display: 'inline-block',
                            }}
                          >
                            {item.department.code}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '13px' }}>
                      {item.createdBy?.name == currentUser?.nom ? "moi" : item.createdBy?.name}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '13px' }}>
                      {new Date(item.updatedAt || item.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '13px' }}>
                      {isFolder ? '—' : formatFileSize(item.fileSize || 0)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, opacity: isHovered ? 1 : 0, transition: 'opacity 0.2s' }}>
                      <Tooltip title={isStarred ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
                        <IconButton
                          size="small"
                          onClick={(e) => toggleStar(e, item.id)}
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
                        onClick={(e) => handleMenuOpen(e, item, item.type)}
                      >
                        <MoreVertIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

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
          currentFolderId && onDocumentRemoveFromFolder && (
            <MenuItem key="remove-from-folder" onClick={() => handleAction(() => onDocumentRemoveFromFolder(selectedItem))}>
              <ListItemIcon>
                <RemoveFromFolderIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Retirer du dossier</ListItemText>
            </MenuItem>
          ),
          <MenuItem key="divider-1" divider sx={{ my: 0.5 }} />,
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
          <MenuItem key="divider-2" divider sx={{ my: 0.5 }} />,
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

export default FolderListView;
