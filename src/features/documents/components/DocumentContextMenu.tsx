/**
 * @fileoverview Document Context Menu Component
 * Context menu for document actions
 */

'use client';

import { Menu, MenuItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import {
  Visibility,
  Download,
  Edit,
  Share,
  DriveFileMove,
  Link,
  Delete,
} from '@mui/icons-material';
import { Document } from '../types';

// ============================================
// TYPES
// ============================================

export interface DocumentContextMenuProps {
  anchorEl: HTMLElement | null;
  document: Document | null;
  onClose: () => void;
  onView?: (doc: Document) => void;
  onDownload?: (doc: Document) => void;
  onEdit?: (doc: Document) => void;
  onRename?: (doc: Document) => void;
  onShare?: (doc: Document) => void;
  onMove?: (doc: Document) => void;
  onCopyLink?: (doc: Document) => void;
  onDelete?: (doc: Document) => void;
}

// ============================================
// COMPONENT
// ============================================

export function DocumentContextMenu({
  anchorEl,
  document: doc,
  onClose,
  onView,
  onDownload,
  onEdit,
  onRename,
  onShare,
  onMove,
  onCopyLink,
  onDelete,
}: DocumentContextMenuProps) {
  const handleAction = (action: ((doc: Document) => void) | undefined) => {
    if (doc && action) {
      action(doc);
    }
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      PaperProps={{ sx: { minWidth: 180 } }}
    >
      <MenuItem onClick={() => handleAction(onView)}>
        <ListItemIcon><Visibility fontSize="small" /></ListItemIcon>
        <ListItemText>Aperçu</ListItemText>
      </MenuItem>
      <MenuItem onClick={() => handleAction(onDownload)}>
        <ListItemIcon><Download fontSize="small" /></ListItemIcon>
        <ListItemText>Télécharger</ListItemText>
      </MenuItem>
      <Divider />
      <MenuItem onClick={() => handleAction(onEdit)}>
        <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
        <ListItemText>Modifier</ListItemText>
      </MenuItem>
      <MenuItem onClick={() => handleAction(onShare)}>
        <ListItemIcon><Share fontSize="small" /></ListItemIcon>
        <ListItemText>Partager</ListItemText>
      </MenuItem>
      <MenuItem onClick={() => handleAction(onMove)}>
        <ListItemIcon><DriveFileMove fontSize="small" /></ListItemIcon>
        <ListItemText>Déplacer</ListItemText>
      </MenuItem>
      <MenuItem onClick={() => handleAction(onCopyLink)}>
        <ListItemIcon><Link fontSize="small" /></ListItemIcon>
        <ListItemText>Copier le lien</ListItemText>
      </MenuItem>
      <Divider />
      <MenuItem onClick={() => handleAction(onDelete)} sx={{ color: 'error.main' }}>
        <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
        <ListItemText>Supprimer</ListItemText>
      </MenuItem>
    </Menu>
  );
}
