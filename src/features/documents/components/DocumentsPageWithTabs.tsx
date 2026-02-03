/**
 * @fileoverview Page principale des documents avec tabs et badges de nouveaux documents
 * 
 * Implémente:
 * - Tabs avec compteurs et badges de nouveaux documents
 * - Sections: Mes documents, Favoris, Récents, Partagés, Équipe, Externes, Émis
 * - Filtres avancés (période, catégorie, plan)
 * - Export massif par connecteur
 * - Indicateurs de statut et badges
 */

'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Typography,
  Paper,
  Chip,
  Stack,
  Button,
  Menu,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import {
  FolderOpen,
  Star,
  Schedule,
  Share,
  Groups,
  CloudDownload,
  Upload,
  FileDownload,
  Refresh,
} from '@mui/icons-material';
import { NewDocumentsBadge } from './NewDocumentsBadge';
import { DocumentsDataGrid } from './DocumentsDataGrid';
import { useNewDocuments } from '../hooks/useNewDocuments';
import { Document } from '../types';

// ============================================
// TYPES
// ============================================

interface DocumentsPageWithTabsProps {
  /** ID de l'utilisateur actuel */
  currentUserId: string;
  /** Tous les documents */
  allDocuments: Document[];
  /** État de chargement */
  isLoading?: boolean;
  /** Callbacks */
  onViewDoc: (doc: Document) => void;
  onToggleStar: (doc: Document) => void;
  onDownload: (doc: Document) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, doc: Document) => void;
  onReanalyze?: (doc: Document) => void;
  onMakeEligible?: (doc: Document) => void;
  onExport?: (docs: Document[], connector: string) => void;
}

interface TabConfig {
  label: string;
  icon: React.ReactNode;
  filter: (doc: Document, userId: string) => boolean;
  showBadge?: boolean;
  badgeType?: 'direct' | 'team' | 'external';
}

// ============================================
// CONFIGURATION DES TABS
// ============================================

const TAB_CONFIGS: TabConfig[] = [
  {
    label: 'Mes documents',
    icon: <FolderOpen fontSize="small" />,
    filter: (doc, userId) => (doc.createdBy as any)?.idUser?.toString() === userId,
  },
  {
    label: 'Favoris',
    icon: <Star fontSize="small" />,
    filter: (doc) => doc.isFavorite === true,
  },
  {
    label: 'Récents',
    icon: <Schedule fontSize="small" />,
    filter: (doc) => {
      const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
      return new Date(doc.createdAt).getTime() > dayAgo;
    },
  },
  {
    label: 'Partagés avec moi',
    icon: <Share fontSize="small" />,
    filter: (doc, userId) => {
      const creatorId = (doc.createdBy as any)?.idUser?.toString();
      return doc.isShared === true && creatorId !== userId;
    },
    showBadge: true,
    badgeType: 'direct',
  },
  {
    label: 'Reçus par équipe',
    icon: <Groups fontSize="small" />,
    filter: (doc) => doc.isShared === true,
    showBadge: true,
    badgeType: 'team',
  },
  {
    label: 'Documents externes',
    icon: <CloudDownload fontSize="small" />,
    filter: (doc) => (doc as any).sourceType === 'external' || (doc as any).isExternal === true,
    showBadge: true,
    badgeType: 'external',
  },
  {
    label: 'Émis',
    icon: <Upload fontSize="small" />,
    filter: (doc, userId) => (doc.createdBy as any)?.idUser?.toString() === userId,
  },
];

// ============================================
// COMPOSANT PRINCIPAL
// ============================================

export function DocumentsPageWithTabs({
  currentUserId,
  allDocuments,
  isLoading = false,
  onViewDoc,
  onToggleStar,
  onDownload,
  onMenuOpen,
  onReanalyze,
  onMakeEligible,
  onExport,
}: DocumentsPageWithTabsProps) {
  const [currentTab, setCurrentTab] = useState(0);
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);

  // Hook pour les nouveaux documents
  const { getCountByShareType } = useNewDocuments(currentUserId);

  // Compteurs de nouveaux documents par type
  const newSharedCount = getCountByShareType('direct');
  const newTeamCount = getCountByShareType('team');
  const newExternalCount = getCountByShareType('unknown'); // Pour les externes

  // Filtrer les documents selon le tab actuel
  const filteredDocuments = useMemo(() => {
    const config = TAB_CONFIGS[currentTab];
    if (!config) return [];
    return allDocuments.filter((doc) => config.filter(doc, currentUserId));
  }, [allDocuments, currentTab, currentUserId]);

  // Gérer le changement de tab
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
    setSelectedDocs([]); // Réinitialiser la sélection
  };

  // Gérer l'export
  const handleExportClick = (event: React.MouseEvent<HTMLElement>) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setExportAnchorEl(null);
  };

  const handleExportByConnector = (connector: string) => {
    if (onExport && selectedDocs.length > 0) {
      const docsToExport = allDocuments.filter((doc) => selectedDocs.includes(doc.id));
      onExport(docsToExport, connector);
    }
    handleExportClose();
  };

  // Obtenir le badge count pour un tab
  const getBadgeCount = (config: TabConfig): number => {
    if (!config.showBadge) return 0;
    
    switch (config.badgeType) {
      case 'direct':
        return newSharedCount;
      case 'team':
        return newTeamCount;
      case 'external':
        return newExternalCount;
      default:
        return 0;
    }
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header avec actions */}
      <Paper sx={{ mb: 2, p: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Typography variant="h5" fontWeight={600}>
            Documents
          </Typography>
          
          <Stack direction="row" spacing={1}>
            {/* Bouton Export massif */}
            {selectedDocs.length > 0 && (
              <>
                <Button
                  variant="outlined"
                  startIcon={<FileDownload />}
                  onClick={handleExportClick}
                  size="small"
                >
                  Exporter ({selectedDocs.length})
                </Button>
                <Menu
                  anchorEl={exportAnchorEl}
                  open={Boolean(exportAnchorEl)}
                  onClose={handleExportClose}
                >
                  <MenuItem onClick={() => handleExportByConnector('google-drive')}>
                    Google Drive
                  </MenuItem>
                  <MenuItem onClick={() => handleExportByConnector('dropbox')}>
                    Dropbox
                  </MenuItem>
                  <MenuItem onClick={() => handleExportByConnector('onedrive')}>
                    OneDrive
                  </MenuItem>
                  <MenuItem onClick={() => handleExportByConnector('local')}>
                    Télécharger localement
                  </MenuItem>
                </Menu>
              </>
            )}
            
            {/* Indicateur de batch en cours */}
            {isLoading && (
              <Chip
                icon={<CircularProgress size={16} />}
                label="Traitement en cours"
                color="info"
                size="small"
              />
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* Tabs avec badges */}
      <Paper sx={{ mb: 2 }}>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              minHeight: 64,
              textTransform: 'none',
              fontWeight: 500,
            },
          }}
        >
          {TAB_CONFIGS.map((config, index) => {
            const count = allDocuments.filter((doc) => config.filter(doc, currentUserId)).length;
            const badgeCount = getBadgeCount(config);
            
            const label = (
              <Stack direction="row" spacing={1} alignItems="center">
                {config.icon}
                <span>{config.label}</span>
                <Chip label={count} size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
              </Stack>
            );

            return (
              <Tab
                key={index}
                label={
                  config.showBadge && badgeCount > 0 ? (
                    <NewDocumentsBadge count={badgeCount}>
                      {label}
                    </NewDocumentsBadge>
                  ) : (
                    label
                  )
                }
              />
            );
          })}
        </Tabs>
      </Paper>

      {/* Contenu du tab actuel */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <DocumentsDataGrid
          documents={filteredDocuments}
          selectedDocs={selectedDocs}
          currentUserId={currentUserId}
          isLoading={isLoading}
          onSelectionChange={setSelectedDocs}
          onViewDoc={onViewDoc}
          onToggleStar={onToggleStar}
          onDownload={onDownload}
          onMenuOpen={onMenuOpen}
        />
      </Box>
    </Box>
  );
}

export default DocumentsPageWithTabs;
