/**
 * @fileoverview Menu d'actions pour les documents avec boutons Réanalyser et Rendre éligible
 */

'use client';

import React from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  MoreVert,
  Star,
  StarBorder,
  Download,
  Share,
  Edit,
  Delete,
  Visibility,
  Refresh,
  CheckCircle,
  Warning,
} from '@mui/icons-material';
import { Document } from '../types';

// ============================================
// TYPES
// ============================================

export interface DocumentActionsMenuProps {
  /** Document concerné */
  document: Document;
  /** Ancre du menu */
  anchorEl: HTMLElement | null;
  /** Menu ouvert */
  open: boolean;
  /** Fermer le menu */
  onClose: () => void;
  /** Callbacks */
  onView?: (doc: Document) => void;
  onToggleStar?: (doc: Document) => void;
  onDownload?: (doc: Document) => void;
  onShare?: (doc: Document) => void;
  onEdit?: (doc: Document) => void;
  onDelete?: (doc: Document) => void;
  onReanalyze?: (doc: Document) => void;
  onMakeEligible?: (doc: Document) => void;
}

// ============================================
// COMPOSANT
// ============================================

export function DocumentActionsMenu({
  document,
  anchorEl,
  open,
  onClose,
  onView,
  onToggleStar,
  onDownload,
  onShare,
  onEdit,
  onDelete,
  onReanalyze,
  onMakeEligible,
}: DocumentActionsMenuProps) {
  
  const handleAction = (callback?: (doc: Document) => void) => {
    if (callback) {
      callback(document);
    }
    onClose();
  };

  // Déterminer si le document est éligible
  const isEligible = (document as any).isEligible !== false;
  const hasAiProcessing = (document as any).aiProcessingStatus;

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      PaperProps={{
        sx: {
          minWidth: 200,
          boxShadow: 3,
        },
      }}
    >
      {/* Voir */}
      {onView && (
        <MenuItem onClick={() => handleAction(onView)}>
          <ListItemIcon>
            <Visibility fontSize="small" />
          </ListItemIcon>
          <ListItemText>Voir</ListItemText>
        </MenuItem>
      )}

      {/* Favoris */}
      {onToggleStar && (
        <MenuItem onClick={() => handleAction(onToggleStar)}>
          <ListItemIcon>
            {document.isFavorite ? (
              <Star fontSize="small" color="warning" />
            ) : (
              <StarBorder fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>
            {document.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          </ListItemText>
        </MenuItem>
      )}

      {/* Télécharger */}
      {onDownload && (
        <MenuItem onClick={() => handleAction(onDownload)}>
          <ListItemIcon>
            <Download fontSize="small" />
          </ListItemIcon>
          <ListItemText>Télécharger</ListItemText>
        </MenuItem>
      )}

      {/* Partager */}
      {onShare && (
        <MenuItem onClick={() => handleAction(onShare)}>
          <ListItemIcon>
            <Share fontSize="small" />
          </ListItemIcon>
          <ListItemText>Partager</ListItemText>
        </MenuItem>
      )}

      <Divider />

      {/* Réanalyser (si AI processing disponible) */}
      {onReanalyze && hasAiProcessing && (
        <MenuItem onClick={() => handleAction(onReanalyze)}>
          <ListItemIcon>
            <Refresh fontSize="small" color="primary" />
          </ListItemIcon>
          <ListItemText>
            Réanalyser
          </ListItemText>
        </MenuItem>
      )}

      {/* Rendre éligible (si non éligible) */}
      {onMakeEligible && !isEligible && (
        <MenuItem onClick={() => handleAction(onMakeEligible)}>
          <ListItemIcon>
            <CheckCircle fontSize="small" color="success" />
          </ListItemIcon>
          <ListItemText>
            Rendre éligible
          </ListItemText>
        </MenuItem>
      )}

      {/* Éditer */}
      {onEdit && (
        <MenuItem onClick={() => handleAction(onEdit)}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText>Modifier</ListItemText>
        </MenuItem>
      )}

      {/* Supprimer */}
      {onDelete && (
        <>
          <Divider />
          <MenuItem onClick={() => handleAction(onDelete)} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <Delete fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Supprimer</ListItemText>
          </MenuItem>
        </>
      )}
    </Menu>
  );
}

// ============================================
// BOUTON AVEC MENU
// ============================================

export interface DocumentActionsButtonProps extends Omit<DocumentActionsMenuProps, 'anchorEl' | 'open' | 'onClose'> {
  /** Taille du bouton */
  size?: 'small' | 'medium' | 'large';
}

export function DocumentActionsButton({
  document,
  size = 'small',
  ...menuProps
}: DocumentActionsButtonProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Tooltip title="Plus d'actions">
        <IconButton size={size} onClick={handleClick}>
          <MoreVert fontSize="small" />
        </IconButton>
      </Tooltip>
      
      <DocumentActionsMenu
        document={document}
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        {...menuProps}
      />
    </>
  );
}

export default DocumentActionsMenu;
