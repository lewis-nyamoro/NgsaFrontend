/**
 * @fileoverview Documents DataGrid Component
 * Tableau des documents utilisant GenericDataGrid avec filtres MUI intégrés
 * 
 * Remplace l'ancien DocumentsTable par un composant moderne avec:
 * - Filtres intégrés par colonne
 * - Recherche rapide globale
 * - Tri multi-colonnes
 * - Pagination
 * - Sélection multiple
 * - Actions par ligne
 */

'use client';

import React, { useMemo, useCallback, useEffect } from 'react';
import { GridColDef, GridRowSelectionModel, GridPaginationModel, GridRenderCellParams } from '@mui/x-data-grid';
import {
  Box,
  Typography,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  alpha,
} from '@mui/material';
import {
  PictureAsPdf,
  Image,
  Description,
  Folder,
  Star,
  StarBorder,
  Download,
  MoreVert,
  InsertDriveFile,
  Visibility,
} from '@mui/icons-material';
import { GenericDataGrid, RowAction } from '@/components/common/tables/GenericDataGrid';
import { Document, formatFileSize, PaginationMeta } from '../types';
import { useNotifications } from '@/lib/notifications/NotificationContext';
import { GridRowParams } from '@mui/x-data-grid';

// ============================================
// TYPES
// ============================================

export interface DocumentsDataGridProps {
  /** Liste des documents à afficher */
  documents: Document[];
  /** IDs des documents sélectionnés */
  selectedDocs: string[];
  /** État de chargement */
  isLoading?: boolean;
  /** Erreur éventuelle */
  error?: Error | null;
  /** Métadonnées de pagination */
  pagination?: PaginationMeta;
  /** Mode de pagination: client ou server */
  paginationMode?: 'client' | 'server';
  /** ID de l'utilisateur actuel (pour détecter les nouveaux docs) */
  currentUserId?: string;
  // Callbacks
  /** Callback lors de changement de sélection */
  onSelectionChange?: (ids: string[]) => void;
  /** Callback lors de changement de page */
  onPageChange?: (page: number) => void;
  /** Callback lors de changement de taille de page */
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  /** Callback pour voir un document */
  onViewDoc: (doc: Document) => void;
  /** Callback pour prévisualiser */
  onPreviewDoc?: (doc: Document) => void;
  /** Callback pour favoris */
  onToggleStar: (doc: Document) => void;
  /** Callback pour télécharger */
  onDownload: (doc: Document) => void;
  /** Callback pour ouvrir le menu contextuel */
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, doc: Document) => void;
}

// ============================================
// HELPERS
// ============================================

/** Retourne l'icône appropriée selon le type de fichier */
function getDocumentIcon(fileType?: string, mimeType?: string) {
  const type = fileType?.toLowerCase() || mimeType?.toLowerCase() || '';

  if (type.includes('pdf')) return <PictureAsPdf sx={{ color: '#D02241' }} />;
  if (type.includes('image') || type.includes('png') || type.includes('jpg') || type.includes('jpeg')) {
    return <Image sx={{ color: '#099F69' }} />;
  }
  if (type.includes('word') || type.includes('doc')) return <Description sx={{ color: '#3385F0' }} />;
  if (type.includes('folder') || type === 'folder') return <Folder sx={{ color: '#F68D2A' }} />;

  return <InsertDriveFile sx={{ color: '#77878F' }} />;
}

/** Formate une date en français */
function formatDate(dateStr?: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// ============================================
// COMPOSANT PRINCIPAL
// ============================================

export function DocumentsDataGrid({
  documents,
  selectedDocs,
  isLoading = false,
  error,
  pagination,
  paginationMode = 'server',
  currentUserId,
  onSelectionChange,
  onPageChange,
  onRowsPerPageChange,
  onViewDoc,
  onPreviewDoc,
  onToggleStar,
  onDownload,
  onMenuOpen,
}: DocumentsDataGridProps) {
  
  // Système de notifications pour marquer les documents comme lus
  const { notifications, markAsRead } = useNotifications();
  
  // Extraire le nom du document depuis le message de notification
  const extractDocumentName = (message: string): string | null => {
    const match = message.match(/Le document "([^"]+)" a été partagé/);
    return match ? match[1] : null;
  };
  
  // Marquer les documents visibles comme lus lors du changement de page
  const markCurrentViewAsSeen = useCallback((visibleDocs: Document[]) => {
    visibleDocs.forEach(doc => {
      const relatedNotifications = notifications.filter(notif => {
        if (notif.category !== 'document' || notif.read) return false;
        
        const docNameInNotif = extractDocumentName(notif.message);
        return docNameInNotif === doc.fileName;
      });
      
      relatedNotifications.forEach(notif => {
        markAsRead(notif.id);
      });
    });
  }, [notifications, markAsRead]);
  
  // Marquer les documents visibles comme vus lors du changement de page
  useEffect(() => {
    if (documents.length > 0) {
      markCurrentViewAsSeen(documents);
    }
  }, [pagination?.page, documents, markCurrentViewAsSeen]);
  
  // Gestion de la sélection
  const handleSelectionChange = useCallback(
    (selection: GridRowSelectionModel) => {
      // MUI DataGrid v8: selection.ids contient les IDs sélectionnés
      const ids = Array.from(selection.ids) as string[];
      onSelectionChange?.(ids);
    },
    [onSelectionChange]
  );

  // Marquer un document comme lu lors de la visualisation
  const handleDocumentClick = useCallback((doc: Document) => {
    // Marquer les notifications associées comme lues
    const relatedNotifications = notifications.filter(notif => {
      if (notif.category !== 'document' || notif.read) return false;
      
      const docNameInNotif = extractDocumentName(notif.message);
      return docNameInNotif === doc.fileName;
    });
    
    relatedNotifications.forEach(notif => {
      markAsRead(notif.id);
    });
    
    // Appeler le handler original
    onViewDoc?.(doc);
  }, [notifications, markAsRead, onViewDoc]);

  // Gestion de la pagination
  const handlePaginationChange = useCallback(
    (model: GridPaginationModel) => {
      if (model.page !== pagination?.page) {
        onPageChange?.(model.page);
      }
      if (model.pageSize !== pagination?.limit) {
        onRowsPerPageChange?.(model.pageSize);
      }
    },
    [pagination, onPageChange, onRowsPerPageChange]
  );

  // Définition des colonnes
  const columns: GridColDef<Document>[] = useMemo(
    () => [
      {
        field: 'fileName',
        headerName: 'Nom',
        flex: 2,
        minWidth: 250,
        renderCell: (params: GridRenderCellParams<Document>) => {
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {getDocumentIcon(params.row.fileType, params.row.mimeType)}
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography 
                    variant="body2" 
                    fontWeight={500} 
                    noWrap
                  >
                    {params.row.fileName}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                  {params.row.momentFort && (
                    <Chip
                      label="Moment Fort"
                      size="small"
                      color="warning"
                      sx={{ height: 18, fontSize: '0.65rem' }}
                    />
                  )}
                </Box>
              </Box>
            </Box>
          );
        },
      },
      {
        field: 'category',
        headerName: 'Catégorie',
        width: 140,
        renderCell: (params) => (
          <Chip
            label={params.value || 'Non classé'}
            size="small"
            sx={{
              bgcolor: '#EAF3FD',
              color: '#3385F0',
              fontWeight: 500,
              fontSize: '0.7rem',
              height: 22,
            }}
          />
        ),
      },
      {
        field: 'fileSize',
        headerName: 'Taille',
        width: 100,
        valueGetter: (value) => value ? formatFileSize(value as number) : '-',
        renderCell: (params) => (
          <Typography variant="body2" color="text.secondary">
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'createdAt',
        headerName: 'Créé le',
        width: 120,
        type: 'date',
        valueGetter: (value) => (value ? new Date(value as string) : null),
        renderCell: (params) => (
          <Typography variant="body2" color="text.secondary">
            {formatDate(params.row.createdAt)}
          </Typography>
        ),
      },
      {
        field: 'updatedAt',
        headerName: 'Modifié le',
        width: 120,
        type: 'date',
        valueGetter: (value) => (value ? new Date(value as string) : null),
        renderCell: (params) => (
          <Typography variant="body2" color="text.secondary">
            {formatDate(params.row.updatedAt)}
          </Typography>
        ),
      },
      {
        field: 'createdBy',
        headerName: 'Par',
        width: 150,
        valueGetter: (value) => (value as Document['createdBy'])?.nom || 'Inconnu',
        renderCell: (params: GridRenderCellParams<Document>) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              sx={{
                width: 24,
                height: 24,
                fontSize: '0.7rem',
                bgcolor: 'primary.main',
              }}
            >
              {params.row.createdBy?.nom?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
            <Typography variant="body2" color="text.secondary" noWrap>
              {params.row.createdBy?.nom || 'Inconnu'}
            </Typography>
          </Box>
        ),
      },
      {
        field: 'actions',
        headerName: 'Actions',
        width: 160,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'right',
        headerAlign: 'right',
        renderCell: (params: GridRenderCellParams<Document>) => (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Tooltip title={params.row.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStar(params.row);
                }}
                sx={{ color: params.row.isFavorite ? 'warning.main' : 'grey.400' }}
              >
                {params.row.isFavorite ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
              </IconButton>
            </Tooltip>
            {onPreviewDoc && (
              <Tooltip title="Aperçu">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreviewDoc(params.row);
                  }}
                  sx={{ color: 'primary.main' }}
                >
                  <Visibility fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Télécharger">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownload(params.row);
                }}
              >
                <Download fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Plus d'options">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onMenuOpen(e, params.row);
                }}
              >
                <MoreVert fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ],
    [onToggleStar, onPreviewDoc, onDownload, onMenuOpen]
  );

  // Modèle de pagination
  const paginationModel = useMemo(
    () => ({
      page: pagination?.page || 0,
      pageSize: pagination?.limit || 25,
    }),
    [pagination]
  );

  return (
    <GenericDataGrid<Document>
      rows={documents}
      columns={columns}
      getRowId={(row) => row.id}
      loading={isLoading}
      error={error}
      sx={{
      }}
      // Sélection
      checkboxSelection
      rowSelectionModel={{ type: 'include', ids: new Set(selectedDocs) }}
      onRowSelectionModelChange={handleSelectionChange}
      // Pagination
      paginationMode={paginationMode}
      rowCount={pagination?.total}
      paginationModel={paginationModel}
      onPaginationModelChange={handlePaginationChange}
      pageSizeOptions={[10, 25, 50, 100]}
      // Filtres et recherche
      filterMode="client"
      showQuickFilter
      quickFilterPlaceholder="Rechercher un document..."
      // Toolbar
      showToolbar
      showColumnsButton
      showFilterButton
      showExportButton
      // Événements
      onRowClick={handleDocumentClick}
      // Style
      height={600}
      density="standard"
      // Responsive
      hideOnMobile={['fileSize', 'createdAt', 'updatedAt', 'createdBy']}
      hideOnTablet={['updatedAt', 'createdBy']}
      // État vide
      emptyMessage="Aucun document trouvé"
      emptyDescription="Commencez par importer votre premier document"
    />
  );
}

export default DocumentsDataGrid;
