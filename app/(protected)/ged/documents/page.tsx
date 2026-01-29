'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  Stack,
  Badge,
  Chip,
  Autocomplete,
  Checkbox,
  ListItemText,
  OutlinedInput,
  CircularProgress,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudUpload,
  Search,
  FilterList,
  Folder,
  InsertDriveFile,
  GridView,
  ViewList,
  Download,
  Delete,
  Share,
  CreateNewFolder,
  Close,
} from '@mui/icons-material';
import { DocumentViewer } from '@/components/common/viewers/DocumentViewer';

// Import des composants modulaires
import {
  useDocuments,
  useSharedDocuments,
  DocumentsTable,
  DocumentViewModal,
  DocumentUploadModal,
  DocumentShareModal,
  DocumentEditModal,
  DocumentSidebar,
  DocumentContextMenu,
  Document,
  formatFileSize,
  UploadFormData,
  documentService,
} from '@/features/documents';
import { EnhancedDocumentShareModal, TeamSharedDocumentsView } from '@/features/documents/components';
import { useSelector } from 'react-redux';
import type { Document as APIDocument, Team } from '@/types/document';
import { getTeamSharedDocuments, getAvailableTeams } from '@/services/documentShareService';
import { useUsers, formatUserForDisplay } from '@/features/users';
import { PageHeader, ConfirmDialog, FullModeOnly, ButtonLoader } from '@/components/common';
import { StatCardSkeleton } from '@/components/common/loaders/StatCardSkeleton';
import { PageTransition } from '@/components/animations/PageTransition';
import { StaggerContainer, StaggerItem } from '@/components/animations/StaggerContainer';
import { FadeIn } from '@/components/animations/FadeIn';
import { useDisplayMode } from '@/hooks/useDisplayMode';
import { uploadService } from '@/features/uploads';
import { useAppDispatch } from '@/store/hooks';
import { registerBatch } from '@/store/slices/uploadBatchesSlice';
import { QuickShareFormData } from '@/features/documents/components/DocumentUploadModal';

// ============================================
// CONSTANTS
// ============================================

const categoryOptions = ['RAPPORT', 'FACTURE', 'CONTRAT', 'COURRIER', 'RH', 'FINANCE', 'JURIDIQUE', 'TECHNIQUE', 'AUTRE'];
const sourceTypeOptions = ['upload', 'mail', 'scan', 'import', 'api'];
const planOptions = [
  { id: '1001', name: 'Plan Standard' },
  { id: '1002', name: 'Plan Premium' },
  { id: '1005', name: 'Plan Gold Personnalisé' },
];

// Extension options for filter
const extensionOptions = [
  { value: 'pdf', label: 'PDF (.pdf)' },
  { value: 'doc', label: 'Word (.doc, .docx)' },
  { value: 'xls', label: 'Excel (.xls, .xlsx)' },
  { value: 'ppt', label: 'PowerPoint (.ppt, .pptx)' },
  { value: 'jpg', label: 'Image (.jpg, .png, .gif)' },
  { value: 'mp4', label: 'Vidéo (.mp4, .avi, .mov)' },
  { value: 'zip', label: 'Archive (.zip, .rar)' },
  { value: 'txt', label: 'Texte (.txt)' },
];

// Mock data for filters (à remplacer par des appels API)
const mockAuthors = [
  { id: '1', name: 'Jean Dupont' },
  { id: '2', name: 'Marie Martin' },
  { id: '3', name: 'Pierre Durand' },
  { id: '4', name: 'Sophie Bernard' },
  { id: '5', name: 'Lucas Petit' },
];

const mockCompanies = [
  { id: '1', name: 'Nyamoro SA' },
  { id: '2', name: 'Tech Solutions' },
  { id: '3', name: 'Finance Corp' },
  { id: '4', name: 'Marketing Pro' },
];

const mockRoadmaps = [
  { id: '1', name: 'Roadmap Q1 2024' },
  { id: '2', name: 'Roadmap Q2 2024' },
  { id: '3', name: 'Projet Migration Cloud' },
  { id: '4', name: 'Refonte Site Web' },
  { id: '5', name: 'Audit Sécurité 2024' },
];

const mockTags = [
  'urgent', 'important', 'confidentiel', 'archive', 'draft', 
  'validé', 'en-attente', 'révision', 'final', 'brouillon',
  'comptabilité', 'juridique', 'marketing', 'technique', 'rh'
];

// Generate year options (last 10 years)
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 10 }, (_, i) => currentYear - i);

// Colors for categories
const categoryColors: Record<string, string> = {
  'RAPPORT': '#3385F0',
  'FACTURE': '#099F69',
  'CONTRAT': '#F68D2A',
  'COURRIER': '#A641FA',
  'RH': '#0DA6D6',
  'FINANCE': '#E91E63',
  'JURIDIQUE': '#9C27B0',
  'TECHNIQUE': '#FF5722',
  'AUTRE': '#77878F',
};

// Colors for file types
const fileTypeColors: Record<string, string> = {
  'pdf': '#E91E63',
  'image': '#099F69',
  'video': '#F68D2A',
  'document': '#3385F0',
  'other': '#77878F',
};

// ============================================
// COMPONENT
// ============================================

export default function DocumentsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Display mode
  const { isEssential } = useDisplayMode();

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [sortBy, setSortBy] = useState<'fileName' | 'createdAt' | 'fileSize' | 'updatedAt'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'ASC' | 'DESC'>('DESC');
  const [isPaginating, setIsPaginating] = useState(false);

  // View state
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState(0); // 0: Tous, 1: Récents, 2: Favoris, 3: Partagés

  // Debounce search query (300ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(0); // Reset to first page on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Filter state - Advanced filters for GED
  const [filterCategories, setFilterCategories] = useState<string[]>([]);
  const [filterYear, setFilterYear] = useState<number | ''>('');
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [filterAuthor, setFilterAuthor] = useState('');
  const [filterCompany, setFilterCompany] = useState('');
  const [filterRoadmaps, setFilterRoadmaps] = useState<string[]>([]);
  const [filterExtensions, setFilterExtensions] = useState<string[]>([]);
  

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filterCategories.length > 0) count++;
    if (filterYear) count++;
    if (filterTags.length > 0) count++;
    if (filterAuthor) count++;
    if (filterCompany) count++;
    if (filterRoadmaps.length > 0) count++;
    if (filterExtensions.length > 0) count++;
    if (debouncedSearch) count++;
    return count;
  }, [filterCategories, filterYear, filterTags, filterAuthor, filterCompany, filterRoadmaps, filterExtensions, debouncedSearch]);

  // API Hook avec pagination et filtres (onglet "Tous")
  const {
    documents,
    isLoading,
    error,
    meta,
    refetch,
    downloadDocument,
    deleteDocument,
    toggleFavorite,
    uploadDocument,
    quickShareDocument,
    isUploading,
    createShareLink,
    isCreatingShareLink,
    shareWithUsers,
    isSharingWithUsers,
  } = useDocuments({ 
    page, 
    size: rowsPerPage, 
    sortBy, 
    sortDirection,
    // Filters matching backend API
    fileName: debouncedSearch || undefined,
    categories: filterCategories.length > 0 ? filterCategories : undefined,
    extensions: filterExtensions.length > 0 ? filterExtensions : undefined,
    year: filterYear || undefined,
    authorId: filterAuthor || undefined,
    companyId: filterCompany || undefined,
    roadmapIds: filterRoadmaps.length > 0 ? filterRoadmaps : undefined,
    tags: filterTags.length > 0 ? filterTags : undefined,
  });

  // Hook pour les documents partagés (onglet "Partagés")
  const {
    documents: sharedDocuments,
    count: sharedCount,
    isLoading: isLoadingShared,
    error: sharedError,
    refetch: refetchShared,
  } = useSharedDocuments();

  // Hook pour récupérer les utilisateurs
  const { users, isLoading: isLoadingUsers } = useUsers();

  // Documents à afficher selon l'onglet actif
  const displayedDocuments = activeTab === 3 ? sharedDocuments : documents;
  const displayedLoading = activeTab === 3 ? isLoadingShared : isLoading;
  const displayedError = activeTab === 3 ? sharedError : error;

  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [createFolderModalOpen, setCreateFolderModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [enhancedShareModalOpen, setEnhancedShareModalOpen] = useState(false);
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [selectedDocForTeamShare, setSelectedDocForTeamShare] = useState<APIDocument | null>(null);

  // Récupération des infos d'authentification pour le partage par équipe
  const token = useSelector((state: any) => state.auth.token);
  const companyId = useSelector((state: any) => state.auth.user?.companyId);

  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuDoc, setMenuDoc] = useState<Document | null>(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });

  // Loader state
  const [loader, setLoader] = useState(false);


  const [isBatchUploading, setIsBatchUploading] = useState(false);

  // Form states
  const [newFolderName, setNewFolderName] = useState('');
  const [newDocName, setNewDocName] = useState('');

  // ============================================
  // HANDLERS
  // ============================================

  const handleSelectAll = () => {
    setSelectedDocs(selectedDocs.length === documents.length ? [] : documents.map((d) => d.id));
  };

  const handleSelectDoc = (id: string) => {
    setSelectedDocs(
      selectedDocs.includes(id)
        ? selectedDocs.filter((d) => d !== id)
        : [...selectedDocs, id]
    );
  };

  const handleViewDoc = (doc: Document) => {
    setSelectedDoc(doc);
    setViewModalOpen(true);
  };

  const handlePreviewDoc = (doc: Document) => {
    setSelectedDoc(doc);
    setPreviewModalOpen(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, doc: Document) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setMenuDoc(doc);
  };

  const handleToggleStar = async (doc: Document) => {
    try {
      await toggleFavorite(doc.id);
      setSnackbar({ open: true, message: doc.isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors de la mise à jour', severity: 'error' });
    }
  };

  const handleCreateFolder = () => {
    if (newFolderName) {
      setCreateFolderModalOpen(false);
      setNewFolderName('');
      setSnackbar({ open: true, message: 'Dossier créé avec succès', severity: 'success' });
    }
  };

  const handleRename = () => {
    if (menuDoc && newDocName) {
      setRenameModalOpen(false);
      setNewDocName('');
      setSnackbar({ open: true, message: 'Document renommé', severity: 'success' });
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedDocs.length > 0) {
        const response = await Promise.all(selectedDocs.map((id) => deleteDocument(id)));
        console.log(response);
        setSelectedDocs([]);
        setDeleteModalOpen(false);
        setSnackbar({ open: true, message: `${selectedDocs.length} élément(s) supprimé(s)`, severity: 'info' });
      } else if (menuDoc) {
        const response = await deleteDocument(menuDoc.id);
        console.log("one doc response" ,response);
        setDeleteModalOpen(false);
      
        setSnackbar({ open: true, message: 'Document supprimé', severity: 'info' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors de la suppression', severity: 'error' });
    }
  };

  const handleDownload = async (doc: Document) => {
    try {
      setSnackbar({ open: true, message: `Téléchargement de ${doc.fileName}...`, severity: 'info' });
      await downloadDocument(doc.id, doc.fileName);
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors du téléchargement', severity: 'error' });
    }
  };

  const handleDownloadFromViewer = () => {
    if (selectedDoc) {
      handleDownload(selectedDoc);
    }
  };

  const handleUpload = async (data: UploadFormData) => {
    if (!data.files || data.files.length === 0) {
      setSnackbar({ open: true, message: 'Veuillez sélectionner un fichier', severity: 'error' });
      return;
    }

    try {
      setLoader(true);
      if (data.files.length === 1) {
        await uploadDocument({
          file: data.files[0],
          category: data.category || undefined,
          description: data.description || undefined,
          tags: data.tags.length > 0 ? data.tags : undefined,
          isMomentFort: data.isMomentFort,
          isRoutine: data.isRoutine,
          deadLine: data.deadLine ? data.deadLine.toDate() : undefined, // Convert Dayjs to Date
          planId: data.planId || undefined,
          sourceType: data.sourceType || undefined,
          useAI: data.useAI,
        });

        // Refresh documents list after successful upload
        await refetch();
        setLoader(false);

        setUploadModalOpen(false);
        setSnackbar({
          open: true,
          message: data.useAI
            ? 'Document importé avec succès. L\'IA analyse le contenu...'
            : 'Document importé avec succès',
          severity: 'success',
        });
      } else {
        setLoader(true);
        setIsBatchUploading(true);
        const res = await uploadService.uploadMulti({
          files: data.files,
          sourceType: data.sourceType,
          planId: data.planId || undefined,
        });
        console.log("multi uplaod batch response ", res);
        dispatch(registerBatch(res));
        setLoader(false);
        setUploadModalOpen(false);
        setSnackbar({ open: true, message: 'Batch créé, analyse IA en cours...', severity: 'success' });
        router.push(`/ged/uploads/batch/${res.batchId}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setSnackbar({ open: true, message: 'Erreur lors de l\'import du document', severity: 'error' });
    } finally {
      setIsBatchUploading(false);
    }
  };

  
  const handleQuickShare = async (data: QuickShareFormData) => {
    console.log("Handling Quick Share with : ",data);
    
    if (!data.files || data.files.length === 0) {
      setSnackbar({ open: true, message: 'Veuillez sélectionner un fichier', severity: 'error' });
      return;
    }

    try {
      setLoader(true);
      await quickShareDocument({
        files: data.files,
        recipients: data.recipients,
      });

      // Refresh documents list after successful upload
      await refetch();
      setLoader(false);
      setUploadModalOpen(false);
      setSnackbar({
        open: true,
        message: 'Document(s) partagé(s) avec succès',
        severity: 'success',
      });
    } catch (error) {
      console.error('Upload error:', error);
      setSnackbar({ open: true, message: 'Erreur lors de l\'import du document', severity: 'error' });
    } finally {
      setIsBatchUploading(false);
      setLoader(false);
    }
  };

  const handleShare = () => {
    setShareModalOpen(false);
    setSnackbar({ open: true, message: 'Document partagé', severity: 'success' });
  };

  const handleTeamShare = (doc: Document) => {
    // Convertir Document vers APIDocument
    const apiDoc: APIDocument = doc as any;
    setSelectedDocForTeamShare(apiDoc);
    setEnhancedShareModalOpen(true);
  };

  const handleTeamShareSuccess = () => {
    setSnackbar({ open: true, message: '✅ Document partagé avec succès', severity: 'success' });
    setEnhancedShareModalOpen(false);
    refetch();
  };

  const handleCopyLink = (doc: Document) => {
    navigator.clipboard.writeText(`https://ngsa.com/docs/${doc.id}`);
    setSnackbar({ open: true, message: 'Lien copié', severity: 'success' });
  };

  // ============================================
  // COMPUTED STATS (based on actual documents)
  // ============================================

  // Calculate storage data by file type
  const storageData = React.useMemo(() => {
    const typeMap: Record<string, number> = {};
    documents.forEach((doc) => {
      const mimeType = doc.mimeType || doc.fileType || 'other';
      let category = 'Autres';
      if (mimeType.includes('pdf')) category = 'PDF';
      else if (mimeType.includes('image')) category = 'Images';
      else if (mimeType.includes('video')) category = 'Vidéos';
      else if (mimeType.includes('word') || mimeType.includes('document')) category = 'Documents';
      else if (mimeType.includes('sheet') || mimeType.includes('excel')) category = 'Tableurs';
      
      typeMap[category] = (typeMap[category] || 0) + (doc.fileSize || 0);
    });

    const total = Object.values(typeMap).reduce((a, b) => a + b, 0) || 1;
    const colors = ['#3385F0', '#099F69', '#F68D2A', '#A641FA', '#0DA6D6', '#77878F'];
    
    return Object.entries(typeMap).map(([name, bytes], i) => ({
      name,
      value: Math.round((bytes / total) * 100),
      color: colors[i % colors.length],
    }));
  }, [documents]);

  // Calculate category stats
  const categoryStats = React.useMemo(() => {
    const catMap: Record<string, number> = {};
    documents.forEach((doc) => {
      const cat = doc.category || 'AUTRE';
      catMap[cat] = (catMap[cat] || 0) + 1;
    });

    return Object.entries(catMap)
      .map(([name, count]) => ({
        name,
        count,
        color: categoryColors[name] || '#77878F',
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 categories
  }, [documents]);

  // Calculate total storage used
  const totalStorageUsed = useMemo(() => {
    return documents.reduce((acc, d) => acc + (d.fileSize || 0), 0);
  }, [documents]);

  // Storage info for sidebar (assuming 50GB total)
  const totalStorageBytes = 50 * 1024 * 1024 * 1024; // 50 GB
  const usagePercent = (totalStorageUsed / totalStorageBytes) * 100;

  // Stats cards
  const stats = [
    { label: 'Total Documents', value: meta?.total?.toString() || documents.length.toString(), icon: <InsertDriveFile />, color: '#3385F0' },
    { label: 'Dossiers', value: documents.filter((d) => d.type === 'folder').length.toString(), icon: <Folder />, color: '#F68D2A' },
    { label: 'Espace utilisé', value: formatFileSize(totalStorageUsed), icon: <CloudUpload />, color: '#099F69' },
    { label: 'Partagés avec moi', value: sharedCount?.toString() || '0', icon: <Share />, color: '#A641FA' },
  ];

  // ============================================
  // RENDER
  // ============================================

  return (
    <PageTransition>
      <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
        {/* Header */}
        <FadeIn delay={0}>
          <PageHeader
        title="Gestion Électronique des Documents"
        description="Organisez, recherchez et partagez vos documents"
        actions={[
          { 
            label: 'Suivi uploads', 
            icon: <CloudUpload />, 
            variant: 'outlined', 
            onClick: () => router.push('/ged/uploads'),
            loading: false
          },
          { 
            label: 'Nouveau dossier', 
            icon: <CreateNewFolder />, 
            variant: 'outlined', 
            onClick: () => setCreateFolderModalOpen(true),
            loading: false
          },
          { 
            label: 'Importer', 
            icon: <CloudUpload />, 
            variant: 'contained', 
            onClick: () => setUploadModalOpen(true),
            loading: loader
          },
          ]}
          />
        </FadeIn>

        {/* Stats - Hidden in Essential mode */}
        <FullModeOnly animation="collapse">
          <StaggerContainer staggerDelay={0.1} delayChildren={0.2}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <StatCardSkeleton key={index} />
                ))
              ) : (
                stats.map((stat, index) => (
                  <StaggerItem key={stat.label}>
                    <motion.div
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Paper 
                        sx={{ 
                          p: 2.5, 
                          cursor: 'pointer',
                          transition: 'box-shadow 0.2s ease-out',
                          '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: `${stat.color}15`, color: stat.color }}>{stat.icon}</Avatar>
                          <Box>
                            <Typography variant="h5" fontWeight={600}>{stat.value}</Typography>
                            <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                          </Box>
                        </Box>
                      </Paper>
                    </motion.div>
                  </StaggerItem>
                ))
              )}
            </Box>
          </StaggerContainer>
        </FullModeOnly>

        {/* Main Content - Full width in Essential mode */}
        <FadeIn delay={0.2} direction="up">
          <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: isEssential 
          ? '1fr' 
          : { xs: '1fr', lg: '1fr 320px' }, 
        gap: 3 
      }}>
        {/* Documents List */}
        <Paper sx={{ overflow: 'hidden' }}>
          {/* Toolbar */}
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  size="small"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>,
                  }}
                  sx={{ width: 250 }}
                />
                <Badge badgeContent={activeFiltersCount} color="primary" invisible={activeFiltersCount === 0}>
                  <Button 
                    variant={activeFiltersCount > 0 ? "contained" : "outlined"} 
                    startIcon={<FilterList />} 
                    size="small" 
                    onClick={() => setFilterModalOpen(true)}
                  >
                    Filtrer
                  </Button>
                </Badge>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {selectedDocs.length > 0 && (
                  <>
                    <Typography variant="body2" color="text.secondary">{selectedDocs.length} sélectionné(s)</Typography>
                    <IconButton size="small" color="primary"><Download fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteModalOpen(true)}><Delete fontSize="small" /></IconButton>
                  </>
                )}
                <IconButton size="small" onClick={() => setViewMode('list')} color={viewMode === 'list' ? 'primary' : 'default'}>
                  <ViewList fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => setViewMode('grid')} color={viewMode === 'grid' ? 'primary' : 'default'}>
                  <GridView fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          </Box>

          {/* Tabs - Hidden in Essential mode */}
          {!isEssential && (
            <Box sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
                <Tab label="Tous" />
                <Tab label="Récents" />
                <Tab label="Favoris" />
                <Tab label="Partagés" />
                <Tab label="Reçus par équipe" />
              </Tabs>
            </Box>
          )}

          {/* Vue des partages d'équipes */}
          {activeTab === 4 && token && companyId && (
            <Box sx={{ p: 2 }}>
              <TeamSharedDocumentsView
                companyId={companyId}
                token={token}
                onDocumentClick={(doc) => {
                  const apiDoc: APIDocument = doc as any;
                  setSelectedDoc(apiDoc as any);
                  setViewModalOpen(true);
                }}
              />
            </Box>
          )}

          {/* Table - Hidden when Team Shares tab is active */}
          {activeTab !== 4 && (
            <DocumentsTable
              documents={displayedDocuments}
              selectedDocs={selectedDocs}
              isLoading={displayedLoading}
              isPaginating={isPaginating}
              error={displayedError}
              pagination={activeTab === 3 ? undefined : meta}
              onPageChange={(newPage) => {
                setIsPaginating(true);
                setPage(newPage);
                // Reset isPaginating after a short delay
                setTimeout(() => setIsPaginating(false), 500);
              }}
              onRowsPerPageChange={(newRowsPerPage) => {
                setIsPaginating(true);
                setRowsPerPage(newRowsPerPage);
                setPage(0); // Reset to first page when changing rows per page
                // Reset isPaginating after a short delay
                setTimeout(() => setIsPaginating(false), 500);
              }}
              onSelectAll={handleSelectAll}
              onSelectDoc={handleSelectDoc}
              onViewDoc={handleViewDoc}
              onPreviewDoc={handlePreviewDoc}
              onToggleStar={handleToggleStar}
              onDownload={handleDownload}
              onMenuOpen={handleMenuOpen}
            />
          )}
        </Paper>

        {/* Sidebar - Hidden in Essential mode */}
        {!isEssential && (
          <DocumentSidebar
            storageData={storageData}
            categoryData={categoryStats}
            usedStorage={formatFileSize(totalStorageUsed)}
            totalStorage="50 GB"
            usagePercent={usagePercent}
            onUploadClick={() => setUploadModalOpen(true)}
            onCategoryClick={(cat) => setSnackbar({ open: true, message: `Catégorie: ${cat}`, severity: 'info' })}
          />
          )}
          </Box>
        </FadeIn>

        {/* Context Menu */}
      <DocumentContextMenu
        anchorEl={anchorEl}
        document={menuDoc}
        onClose={() => setAnchorEl(null)}
        onView={handleViewDoc}
        onDownload={handleDownload}
        onEdit={(doc) => { setSelectedDoc(doc); setEditModalOpen(true); }}
        onShare={(doc) => { handleTeamShare(doc); }}
        onMove={() => setMoveModalOpen(true)}
        onCopyLink={handleCopyLink}
        onDelete={() => setDeleteModalOpen(true)}
      />

      {/* View Modal */}
      <DocumentViewModal
        open={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        document={selectedDoc}
        onDownload={(doc) => { handleDownload(doc); setViewModalOpen(false); }}
        onShare={(doc) => { setViewModalOpen(false); handleTeamShare(doc); }}
        onEdit={(doc) => { setViewModalOpen(false); setSelectedDoc(doc); setEditModalOpen(true); }}
      />

      {/* Upload Modal */}
      <DocumentUploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSubmit={handleUpload}
        onQuickShareSubmit={handleQuickShare}
        categories={categoryOptions}
        availableUsers={users.map(formatUserForDisplay)}
        sourceTypes={sourceTypeOptions}
        plans={planOptions}
        isUploading={isUploading || isBatchUploading}
      />

      {/* Share Modal - Ancien système */}
      <DocumentShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        document={selectedDoc || menuDoc}
        onCreateShareLink={async (documentId, expiresAt) => {
          return await createShareLink({ id: documentId, data: { expiresAt } });
        }}
        onShareWithUsers={async (data) => {
          await shareWithUsers(data);
        }}
        onDeletePermission={async (permissionId) => {
          try {
            await documentService.deletePermission(permissionId);
            await refetch();
            setSnackbar({ open: true, message: 'Accès révoqué avec succès', severity: 'success' });
          } catch (error) {
            setSnackbar({ open: true, message: 'Erreur lors de la révocation', severity: 'error' });
          }
        }}
        availableUsers={users.map(formatUserForDisplay)}
        isLoading={isCreatingShareLink}
        isLoadingUsers={isLoadingUsers}
      />

      {/* Enhanced Share Modal - Nouveau système avec équipes */}
      {selectedDocForTeamShare && token && companyId && (
        <EnhancedDocumentShareModal
          open={enhancedShareModalOpen}
          onClose={() => {
            setEnhancedShareModalOpen(false);
            setSelectedDocForTeamShare(null);
          }}
          document={selectedDocForTeamShare}
          companyId={companyId}
          token={token}
          onShareSuccess={handleTeamShareSuccess}
          onCreateShareLink={async (documentId, expiresAt) => {
            return await createShareLink({ id: documentId, data: { expiresAt } });
          }}
        />
      )}

      {/* Edit Modal */}
      <DocumentEditModal
        open={editModalOpen}
        document={selectedDoc}
        onClose={() => setEditModalOpen(false)}
        onSuccess={() => {
          refetch();
          setSnackbar({ open: true, message: 'Document modifié avec succès', severity: 'success' });
        }}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteModalOpen}
        title="Confirmer la suppression"
        message={
          selectedDocs.length > 0
            ? `Êtes-vous sûr de vouloir supprimer ${selectedDocs.length} élément(s) ? Cette action est irréversible.`
            : `Êtes-vous sûr de vouloir supprimer "${menuDoc?.fileName}" ? Cette action est irréversible.`
        }
        confirmLabel="Supprimer"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />

      {/* Create Folder Modal */}
      <Dialog open={createFolderModalOpen} onClose={() => setCreateFolderModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box component="span" sx={{ fontWeight: 600 }}>Nouveau dossier</Box>
          <IconButton onClick={() => setCreateFolderModalOpen(false)}><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TextField label="Nom du dossier" fullWidth value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} autoFocus sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCreateFolderModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleCreateFolder} disabled={!newFolderName}>Créer</Button>
        </DialogActions>
      </Dialog>

      {/* Rename Modal */}
      <Dialog open={renameModalOpen} onClose={() => setRenameModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box component="span" sx={{ fontWeight: 600 }}>Renommer</Box>
          <IconButton onClick={() => setRenameModalOpen(false)}><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TextField label="Nouveau nom" fullWidth value={newDocName} onChange={(e) => setNewDocName(e.target.value)} autoFocus sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setRenameModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleRename} disabled={!newDocName}>Renommer</Button>
        </DialogActions>
      </Dialog>

      {/* Move Modal */}
      <Dialog open={moveModalOpen} onClose={() => setMoveModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box component="span" sx={{ fontWeight: 600 }}>Déplacer vers</Box>
          <IconButton onClick={() => setMoveModalOpen(false)}><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1}>
            {['Finance', 'RH', 'Marketing', 'Juridique', 'Tech'].map((folder) => (
              <Box
                key={folder}
                sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, cursor: 'pointer', borderRadius: 1, '&:hover': { bgcolor: 'grey.100' } }}
                onClick={() => { setMoveModalOpen(false); setSnackbar({ open: true, message: `Déplacé vers ${folder}`, severity: 'success' }); }}
              >
                <Folder color="warning" />
                <Typography variant="body2">{folder}</Typography>
              </Box>
            ))}
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Filter Modal - Advanced GED Filters */}
      <Dialog open={filterModalOpen} onClose={() => setFilterModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Box component="span" sx={{ fontWeight: 600 }}>Filtres avancés</Box>
            {activeFiltersCount > 0 && (
              <Chip 
                size="small" 
                label={`${activeFiltersCount} actif${activeFiltersCount > 1 ? 's' : ''}`} 
                color="primary" 
                sx={{ ml: 1.5 }} 
              />
            )}
          </Box>
          <IconButton onClick={() => setFilterModalOpen(false)}><Close /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3} sx={{ pt: 1 }}>
            {/* Catégories - Choix multiple */}
            <FormControl fullWidth size="small">
              <InputLabel>Catégories</InputLabel>
              <Select
                multiple
                value={filterCategories}
                onChange={(e) => setFilterCategories(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                input={<OutlinedInput label="Catégories" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" sx={{ bgcolor: categoryColors[value] + '20', color: categoryColors[value] }} />
                    ))}
                  </Box>
                )}
              >
                {categoryOptions.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    <Checkbox checked={filterCategories.indexOf(cat) > -1} size="small" />
                    <ListItemText primary={cat} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Année de contenu */}
            <FormControl fullWidth size="small">
              <InputLabel>Année de publication</InputLabel>
              <Select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value as number | '')}
                label="Année de publication"
              >
                <MenuItem value="">Toutes les années</MenuItem>
                {yearOptions.map((year) => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Tags - Autocomplete multiple */}
            <Autocomplete
              multiple
              freeSolo
              options={mockTags}
              value={filterTags}
              onChange={(_, newValue) => setFilterTags(newValue)}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option}
                    label={option}
                    size="small"
                    sx={{ bgcolor: 'primary.light', color: 'primary.dark' }}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tags"
                  placeholder="Rechercher ou ajouter un tag..."
                  size="small"
                />
              )}
            />

            {/* Auteur */}
            <Autocomplete
              options={mockAuthors}
              getOptionLabel={(option) => option.name}
              value={mockAuthors.find(a => a.id === filterAuthor) || null}
              onChange={(_, newValue) => setFilterAuthor(newValue?.id || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Auteur (publié par)"
                  placeholder="Rechercher un auteur..."
                  size="small"
                />
              )}
            />

            {/* Entreprise concernée */}
            <Autocomplete
              options={mockCompanies}
              getOptionLabel={(option) => option.name}
              value={mockCompanies.find(c => c.id === filterCompany) || null}
              onChange={(_, newValue) => setFilterCompany(newValue?.id || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Entreprise concernée"
                  placeholder="Rechercher une entreprise..."
                  size="small"
                />
              )}
            />

            {/* Feuilles de route - Choix multiple */}
            <Autocomplete
              multiple
              options={mockRoadmaps}
              getOptionLabel={(option) => option.name}
              value={mockRoadmaps.filter(r => filterRoadmaps.includes(r.id))}
              onChange={(_, newValue) => setFilterRoadmaps(newValue.map(v => v.id))}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option.id}
                    label={option.name}
                    size="small"
                    sx={{ bgcolor: '#A641FA20', color: '#A641FA' }}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Feuilles de route"
                  placeholder="Sélectionner des feuilles de route..."
                  size="small"
                />
              )}
            />

            {/* Extensions de fichier - Choix multiple */}
            <FormControl fullWidth size="small">
              <InputLabel>Extensions de fichier</InputLabel>
              <Select
                multiple
                value={filterExtensions}
                onChange={(e) => setFilterExtensions(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                input={<OutlinedInput label="Extensions de fichier" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => {
                      const ext = extensionOptions.find(e => e.value === value);
                      return <Chip key={value} label={ext?.label || value} size="small" />;
                    })}
                  </Box>
                )}
              >
                {extensionOptions.map((ext) => (
                  <MenuItem key={ext.value} value={ext.value}>
                    <Checkbox checked={filterExtensions.indexOf(ext.value) > -1} size="small" />
                    <ListItemText primary={ext.label} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Séparateur pour le tri */}
            <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2, mt: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
                Options de tri
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Trier par</InputLabel>
                  <Select 
                    label="Trier par" 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  >
                    <MenuItem value="createdAt">Date de création</MenuItem>
                    <MenuItem value="updatedAt">Date de modification</MenuItem>
                    <MenuItem value="fileName">Nom</MenuItem>
                    <MenuItem value="fileSize">Taille</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth size="small">
                  <InputLabel>Ordre</InputLabel>
                  <Select 
                    label="Ordre" 
                    value={sortDirection}
                    onChange={(e) => setSortDirection(e.target.value as 'ASC' | 'DESC')}
                  >
                    <MenuItem value="DESC">Décroissant</MenuItem>
                    <MenuItem value="ASC">Croissant</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
          <Button 
            color="inherit"
            onClick={() => {
              setFilterCategories([]);
              setFilterYear('');
              setFilterTags([]);
              setFilterAuthor('');
              setFilterCompany('');
              setFilterRoadmaps([]);
              setFilterExtensions([]);
              setSortBy('createdAt');
              setSortDirection('DESC');
              setPage(0);
            }}
          >
            Réinitialiser tout
          </Button>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button onClick={() => setFilterModalOpen(false)}>Annuler</Button>
            <Button 
              variant="contained" 
              onClick={() => {
                setPage(0);
                setFilterModalOpen(false);
              }}
            >
              Appliquer les filtres
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
      </Snackbar>

      {/* Document Preview Dialog */}
      <Dialog
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: '90vh',
            maxHeight: '90vh',
          }
        }}
      >
        <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
          {selectedDoc && (
            <DocumentViewer
              fileUrl={selectedDoc.filePath || selectedDoc.filePath || '#'}
              fileName={selectedDoc.fileName}
              fileType={selectedDoc.mimeType || selectedDoc.fileType || 'application/octet-stream'}
              onClose={() => setPreviewModalOpen(false)}
              onDownload={handleDownloadFromViewer}
              allowEdit={
                selectedDoc.mimeType?.includes('word') || 
                selectedDoc.mimeType?.includes('excel') || 
                selectedDoc.mimeType?.includes('powerpoint') ||
                selectedDoc.fileType?.includes('doc') ||
                selectedDoc.fileType?.includes('xls') ||
                selectedDoc.fileType?.includes('ppt')
              }
            />
          )}
        </DialogContent>
      </Dialog>

        {/* Loader */}
        {loader && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255,255,255,0.8)',
              backdropFilter: 'blur(4px)',
              zIndex: 9999,
            }}
          >
            <CircularProgress color='primary' />
          </motion.div>
        )}
      </Box>
    </PageTransition>
  );
}
