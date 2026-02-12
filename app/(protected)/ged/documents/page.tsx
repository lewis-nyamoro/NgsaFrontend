"use client";

import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
} from "react";

import { flushSync } from "react-dom";

import { useAppSelector } from "@/store/hooks";

import { useRouter } from "next/navigation";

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
  Tooltip,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import { motion, AnimatePresence } from "framer-motion";

import {
  CloudUpload,
  Search,
  FilterList,
  Folder as FolderIcon,
  InsertDriveFile,
  GridView,
  ViewList,
  Download,
  Delete,
  Share,
  CreateNewFolder,
  Close,
  Home,
  SmartToy,
} from "@mui/icons-material";

import { DocumentViewer } from "@/components/common/viewers/DocumentViewer";

// Import des composants modulaires
import {
  useDocuments,
  DocumentsTable,
  DocumentGridView,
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
} from "@/features/documents";

import { useSharedDocumentsPaginated } from "@/features/documents/hooks/useDocuments";

import {
  EnhancedDocumentShareModal,
  TeamSharedDocumentsView,
  FolderBreadcrumb,
  FolderListView,
  FolderContentView,
  FolderFormModal,
  ViewModeSwitch,
  ViewType,
  MoveToFolderModal,
  DocumentToMove,
  DocumentsToolbar,
  DocumentsStats,
  StatItem,
} from "@/features/documents/components";

import { useFolders } from "@/features/documents/hooks/useFolders";

import type { Folder } from "@/types/folder";

import { useSelector } from "react-redux";

import type { Document as APIDocument, Team } from "@/types/document";

import { useUsers, formatUserForDisplay } from "@/features/users";

import {
  PageHeader,
  ConfirmDialog,
  FullModeOnly,
  ButtonLoader,
} from "@/components/common";

import { LoadingOverlay } from "@/components/common/loaders";

import { StatCardSkeleton } from "@/components/common/loaders/StatCardSkeleton";

import { PageTransition } from "@/components/animations/PageTransition";

import {
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/StaggerContainer";

import { FadeIn } from "@/components/animations/FadeIn";

import { useDisplayMode } from "@/hooks/useDisplayMode";

import { uploadService } from "@/features/uploads";

import { PageNavigation } from "@/components/common/navigation";

import { useAppDispatch } from "@/store/hooks";

import { registerBatch } from "@/store/slices/uploadBatchesSlice";
import type { UploadBatchTracking } from "@/features/uploads/types";

import { invalidateCache as invalidateDocsCache } from "@/store/slices/documentsSlice";

import { invalidateFolderDocumentsCache } from "@/store/slices/foldersSlice";

import { QuickShareFormData } from "@/features/documents/components/DocumentUploadModal";

import { useNotifications } from "@/lib/notifications";
import {
  selectUnreadTeamSharedCount,
  selectUnreadUserSharedCount,
  selectUserSharedMeta,
} from "@/store/slices/sharedDocumentsSlice";
import {
  setTeamSharedDocuments,
  setTeamSharedError,
  setTeamSharedLoading,
} from "@/store/slices/sharedDocumentsSlice";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/constants";
import { getDocumentsReceivedByTeams } from "@/services/documentShareService";

// ============================================

// CONSTANTS

// ============================================
const categoryOptions = [
  "RAPPORT",
  "FACTURE",
  "CONTRAT",
  "COURRIER",
  "RH",
  "FINANCE",
  "JURIDIQUE",
  "TECHNIQUE",
  "AUTRE",
];

const sourceTypeOptions = ["upload", "mail", "scan", "import", "api"];

const planOptions = [
  { id: "1001", name: "Plan Standard" },
  { id: "1002", name: "Plan Premium" },
  { id: "1005", name: "Plan Gold Personnalisé" },
];

// Extension options for filter
const extensionOptions = [
  { value: "pdf", label: "PDF (.pdf)" },
  { value: "doc", label: "Word (.doc, .docx)" },
  { value: "xls", label: "Excel (.xls, .xlsx)" },
  { value: "ppt", label: "PowerPoint (.ppt, .pptx)" },
  { value: "jpg", label: "Image (.jpg, .png, .gif)" },
  { value: "mp4", label: "Vidéo (.mp4, .avi, .mov)" },
  { value: "zip", label: "Archive (.zip, .rar)" },
  { value: "txt", label: "Texte (.txt)" },
];

// Mock data for filters (à remplacer par des appels API)
const mockAuthors = [
  { id: "1", name: "Jean Dupont" },
  { id: "2", name: "Marie Martin" },
  { id: "3", name: "Pierre Durand" },
  { id: "4", name: "Sophie Bernard" },
  { id: "5", name: "Lucas Petit" },
];

const mockCompanies = [
  { id: "1", name: "Nyamoro SA" },
  { id: "2", name: "Tech Solutions" },
  { id: "3", name: "Finance Corp" },
  { id: "4", name: "Marketing Pro" },
];

const mockRoadmaps = [
  { id: "1", name: "Roadmap Q1 2024" },
  { id: "2", name: "Roadmap Q2 2024" },
  { id: "3", name: "Projet Migration Cloud" },
  { id: "4", name: "Refonte Site Web" },
  { id: "5", name: "Audit Sécurité 2024" },
];

const mockTags = [
  "urgent",
  "important",
  "confidentiel",
  "archive",
  "draft",
  "validé",
  "en-attente",
  "révision",
  "final",
  "brouillon",
  "comptabilité",
  "juridique",
  "marketing",
  "technique",
  "rh",
];

// Generate year options (last 10 years)
const currentYear = new Date().getFullYear();

const yearOptions = Array.from({ length: 10 }, (_, i) => currentYear - i);

// Colors for categories
const categoryColors: Record<string, string> = {
  RAPPORT: "#3385F0",
  FACTURE: "#099F69",
  CONTRAT: "#F68D2A",
  COURRIER: "#A641FA",
  RH: "#0DA6D6",
  FINANCE: "#E91E63",
  JURIDIQUE: "#9C27B0",
  TECHNIQUE: "#FF5722",
  AUTRE: "#77878F",
};

// Colors for file types
const fileTypeColors: Record<string, string> = {
  pdf: "#E91E63",
  image: "#099F69",
  video: "#F68D2A",
  document: "#3385F0",
  other: "#77878F",
};

// ============================================

// COMPONENT

// ============================================
export default function DocumentsPage() {
  const router = useRouter();

  const dispatch = useAppDispatch();

  // Vérifier si un batch IA est en cours (UPLOADING ou AI_PROCESSING)
  const hasActiveBatch = useAppSelector((state) => {
    const batches = state.uploadBatches?.batchesById ?? {};
    return Object.values(batches).some(
      (b) =>
        (b as UploadBatchTracking).status === "UPLOADING" ||
        (b as UploadBatchTracking).status === "AI_PROCESSING",
    );
  });

  // Display mode
  const { isEssential } = useDisplayMode();

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [sortBy, setSortBy] = useState<
    "fileName" | "createdAt" | "fileSize" | "updatedAt"
  >("createdAt");

  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [isPaginating, setIsPaginating] = useState(false);

  // View state
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState(0); // 0: Tous, 1: Récents, 2: Favoris, 3: Partagés, 4: Reçus par équipe

  // Gérer le paramètre tab dans l'URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam) {
      const tabIndex = parseInt(tabParam, 10);
      if (!isNaN(tabIndex) && tabIndex >= 0 && tabIndex <= 4) {
        setActiveTab(tabIndex);
      }
    }
  }, []);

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
  const [filterYear, setFilterYear] = useState<number | "">("");
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [filterAuthor, setFilterAuthor] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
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
  }, [
    filterCategories,
    filterYear,
    filterTags,
    filterAuthor,
    filterCompany,
    filterRoadmaps,
    filterExtensions,
    debouncedSearch,
  ]);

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
    markAsSeen,
    markDocumentAsRead,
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

  useNotifications();
  const unreadUserDocuments = useAppSelector(selectUnreadUserSharedCount);
  const unreadTeamDocuments = useAppSelector(selectUnreadTeamSharedCount);
  const userSharedMeta = useAppSelector(selectUserSharedMeta);

  const {
    documents: sharedDocumentsPaginated,
    pagination: sharedPagination,
    isLoading: isLoadingSharedPaginated,
    error: sharedErrorPaginated,
    refetch: refetchSharedPaginated,
  } = useSharedDocumentsPaginated({
    page,
    size: rowsPerPage,
  });

  // Les refetch SSE (upload/partage) sont gérés au niveau global (NotificationContext)

  // pour garantir l'ordre: refetch -> notification, et éviter les refetch en double.

  // Hook pour récupérer les utilisateurs
  const { users, isLoading: isLoadingUsers } = useUsers();

  // Documents à afficher selon l'onglet actif
  const displayedDocuments =
    activeTab === 3 ? sharedDocumentsPaginated : documents;
  const displayedLoading =
    activeTab === 3 ? isLoadingSharedPaginated : isLoading;
  const displayedError = activeTab === 3 ? sharedErrorPaginated : error;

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
  const [selectedDocForTeamShare, setSelectedDocForTeamShare] =
    useState<APIDocument | null>(null);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  // Récupération des infos d'authentification pour le partage par équipe
  const token = useSelector((state: any) => state.auth.token);
  const companyId = useSelector((state: any) => state.auth.user?.companyId);
  // Pré-chargement des documents partagés via équipes dès l'ouverture de la page
  // (pour ne pas attendre le clic sur l'onglet)
  const teamSharedBootstrapPage = 0;
  const teamSharedBootstrapSize = 25;
  const teamSharedBootstrapQueryKey = useMemo(
    () => [
      ...QUERY_KEYS.documents,
      "team-shared",
      companyId,
      teamSharedBootstrapPage,
      teamSharedBootstrapSize,
    ],
    [companyId],
  );

  const {
    data: teamSharedBootstrapData,
    isLoading: teamSharedBootstrapLoading,
    error: teamSharedBootstrapError,
  } = useQuery({
    queryKey: teamSharedBootstrapQueryKey,
    queryFn: () =>
      getDocumentsReceivedByTeams(
        { companyId, token },
        { page: teamSharedBootstrapPage, size: teamSharedBootstrapSize },
      ),
    enabled: Boolean(companyId && token),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    dispatch(setTeamSharedLoading(teamSharedBootstrapLoading));
  }, [dispatch, teamSharedBootstrapLoading]);

  useEffect(() => {
    dispatch(
      setTeamSharedError(
        teamSharedBootstrapError
          ? ((teamSharedBootstrapError as any).message ??
              String(teamSharedBootstrapError))
          : null,
      ),
    );
  }, [dispatch, teamSharedBootstrapError]);

  useEffect(() => {
    if (!teamSharedBootstrapData) return;

    const docs = (teamSharedBootstrapData as any)?.documents || [];
    const total = (teamSharedBootstrapData as any)?.total ?? docs.length;
    const size =
      (teamSharedBootstrapData as any)?.size ?? teamSharedBootstrapSize;
    const page =
      (teamSharedBootstrapData as any)?.page ?? teamSharedBootstrapPage;
    const totalPages = (teamSharedBootstrapData as any)?.totalPages ?? 1;

    dispatch(
      setTeamSharedDocuments({
        documents: docs,
        meta: {
          total,
          page,
          limit: size,
          totalPages,
          hasNext: page + 1 < totalPages,
          hasPrevious: page > 0,
        },
        unreadCountTeamsDocument:
          (teamSharedBootstrapData as any)?.unreadCountTeamsDocument ?? 0,
      }),
    );
  }, [dispatch, teamSharedBootstrapData]);

  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuDoc, setMenuDoc] = useState<Document | null>(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "info",
  });

  // Loader state
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isBatchUploading, setIsBatchUploading] = useState(false);
  const [batchUploadProgress, setBatchUploadProgress] = useState(0);
  const [batchUploadError, setBatchUploadError] = useState<
    string | undefined
  >();

  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);
  // Form states
  const [newFolderName, setNewFolderName] = useState("");
  const [newDocName, setNewDocName] = useState("");

  // Badge states
  const unreadCountUserDocument = useAppSelector(selectUnreadUserSharedCount);
  const unreadCountTeamDocument = useAppSelector(selectUnreadTeamSharedCount);

  // ============================================

  // FOLDER MANAGEMENT STATE

  // ============================================

  // Vue par défaut : dossiers
  const [contentViewType, setContentViewType] = useState<ViewType>("folders");

  // Hook de gestion des dossiers
  const {
    folders,
    documents: folderDocuments,
    isLoading: isFoldersLoading,
    error: foldersError,
    currentFolder,
    breadcrumbs,
    refetch: refetchFolders,
    createFolder,
    updateFolder,
    deleteFolder: deleteFolderService,
    navigateToFolder,
    getChildFolders,
    addDocumentToFolder,
    removeDocumentFromFolder,
    moveDocumentsToFolder,
  } = useFolders({ autoLoad: true });

  // États des modals de dossiers
  const [folderFormModalOpen, setFolderFormModalOpen] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [parentFolderForCreation, setParentFolderForCreation] =
    useState<Folder | null>(null);
  const [folderToDelete, setFolderToDelete] = useState<Folder | null>(null);
  // États pour le modal de déplacement de documents
  const [documentsToMove, setDocumentsToMove] = useState<DocumentToMove[]>([]);

  // ============================================

  // FOLDER HANDLERS

  // ============================================
  const handleFolderClick = async (folder: Folder) => {
    await navigateToFolder(folder.id);
  };

  const handleCreateFolder = () => {
    setSelectedFolder(null);
    setParentFolderForCreation(currentFolder);
    setFolderFormModalOpen(true);
  };

  const handleEditFolder = (folder: Folder) => {
    setSelectedFolder(folder);
    setParentFolderForCreation(null);
    setFolderFormModalOpen(true);
  };

  const handleCreateSubFolder = (parentFolder: Folder) => {
    setSelectedFolder(null);
    setParentFolderForCreation(parentFolder);
    setFolderFormModalOpen(true);
  };

  const handleDeleteFolder = (folder: Folder) => {
    setFolderToDelete(folder);
    setDeleteModalOpen(true);
  };

  // ============================================

  // DOCUMENT-FOLDER HANDLERS

  // ============================================

  // Ouvrir le modal pour déplacer/ajouter un document à un dossier
  const handleDocumentMove = (document: any) => {
    const docToMove = {
      id: document.id,
      fileName: document.fileName,
      mimeType: document.mimeType,
    };

    // Utiliser flushSync pour forcer la mise à jour synchrone avant d'ouvrir la modale
    flushSync(() => {
      setDocumentsToMove([docToMove]);
    });

    // Maintenant documentsToMove est à jour, on peut ouvrir la modale
    setMoveModalOpen(true);
  };

  // Alias pour ajouter un document à un dossier (même comportement)
  const handleDocumentAddToFolder = handleDocumentMove;

  // Retirer un document du dossier actuel
  const handleDocumentRemoveFromFolder = async (document: any) => {
    if (!currentFolder) return;
    try {
      await removeDocumentFromFolder(document.id, currentFolder.id);
      setSnackbar({
        open: true,
        message: `"${document.fileName}" retiré du dossier`,
        severity: "success",
      });

      // Rafraîchir les documents du dossier
      await navigateToFolder(currentFolder.id);
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Erreur lors du retrait du document",
        severity: "error",
      });
    }
  };

  // Drag & drop d'un document vers un dossier
  const handleFolderDrop = async (documentData: any, targetFolder: Folder) => {
    try {
      await addDocumentToFolder(documentData.id, targetFolder.id);
      setSnackbar({
        open: true,
        message: `Document déplacé vers "${targetFolder.name}"`,
        severity: "success",
      });

      // Rafraîchir si on est dans un dossier
      if (currentFolder) {
        await navigateToFolder(currentFolder.id);
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Erreur lors du déplacement",
        severity: "error",
      });
    }
  };

  // Confirmer le déplacement dans le modal
  const handleMoveConfirm = async (
    targetFolderId: string | null,
    docs: DocumentToMove[],
  ) => {
    try {
      const documentIds = docs.map((d) => d.id);

      // Appeler addDocumentToFolder pour chaque document
      for (const docId of documentIds) {
        if (targetFolderId) {
          await addDocumentToFolder(docId, targetFolderId);
        }
      }

      // Invalider le cache Redux
      dispatch(invalidateDocsCache());
      if (currentFolder) {
        dispatch(invalidateFolderDocumentsCache(currentFolder.id));
      }

      if (targetFolderId) {
        dispatch(invalidateFolderDocumentsCache(targetFolderId));
      }

      // Rafraîchir selon le contexte
      if (currentFolder) {
        await navigateToFolder(currentFolder.id);
      }

      await refetch();

      // Fermer la modale APRÈS le succès
      setMoveModalOpen(false);
      setDocumentsToMove([]);

      // Afficher le toast immédiatement après la fermeture
      setSnackbar({
        open: true,
        message:
          docs.length > 1
            ? `${docs.length} documents déplacés avec succès`
            : `Document déplacé avec succès`,
        severity: "success",
      });
    } catch (error) {
      console.error("[Move] Error during move operation:", error);

      // En cas d'erreur, l'exception est propagée à la modale
      throw error;
    }
  };

  const handleConfirmDeleteFolder = async () => {
    if (!folderToDelete) return;
    try {
      await deleteFolderService(folderToDelete.id);

      // Invalider le cache Redux
      dispatch(invalidateDocsCache());

      if (currentFolder) {
        dispatch(invalidateFolderDocumentsCache(currentFolder.id));
      }

      setSnackbar({
        open: true,
        message: "Dossier supprimé avec succès",
        severity: "success",
      });

      setDeleteModalOpen(false);

      setFolderToDelete(null);
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Erreur lors de la suppression du dossier",
        severity: "error",
      });
    }
  };

  const handleSubmitFolder = async (data: any) => {
    try {
      if (selectedFolder) {
        await updateFolder(selectedFolder.id, data);

        setSnackbar({
          open: true,
          message: "Dossier modifié avec succès",
          severity: "success",
        });
      } else {
        await createFolder(data);

        setSnackbar({
          open: true,
          message: "Dossier créé avec succès",
          severity: "success",
        });
      }

      // Invalider le cache Redux après création/modification
      dispatch(invalidateDocsCache());

      if (currentFolder) {
        dispatch(invalidateFolderDocumentsCache(currentFolder.id));
      }

      setFolderFormModalOpen(false);

      setSelectedFolder(null);

      setParentFolderForCreation(null);
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || "Erreur lors de l'opération",
        severity: "error",
      });
    }
  };

  // ============================================

  // DOCUMENT HANDLERS

  // ============================================
  const handleSelectAll = () => {
    setSelectedDocs(
      selectedDocs.length === documents.length
        ? []
        : documents.map((d) => d.id),
    );
  };

  const handleSelectDoc = (id: string) => {
    setSelectedDocs(
      selectedDocs.includes(id)
        ? selectedDocs.filter((d) => d !== id)
        : [...selectedDocs, id],
    );
  };

  const handleViewDoc = async (doc: Document) => {
    setSelectedDoc(doc);

    setViewModalOpen(true);

    await markAsSeen(doc.id);

    await markDocumentAsRead(doc.id);
  };

  const handleDocumentTeamTableClick = async (doc: Document) => {
    setSelectedDoc(doc);

    setViewModalOpen(true);

    if (doc.isNew) {
      await markAsSeen(doc.id);
    }

    if (doc.isRead) {
      await markDocumentAsRead(doc.id);
    }
  };

  const handlePreviewDoc = (doc: Document) => {
    setSelectedDoc(doc);

    setPreviewModalOpen(true);
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    doc: Document,
  ) => {
    event.stopPropagation();

    setAnchorEl(event.currentTarget);

    setMenuDoc(doc);
  };

  const handleToggleStar = async (doc: Document) => {
    try {
      await toggleFavorite(doc.id);

      setSnackbar({
        open: true,
        message: doc.isFavorite ? "Retiré des favoris" : "Ajouté aux favoris",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Erreur lors de la mise à jour",
        severity: "error",
      });
    }
  };

  const handleRename = () => {
    if (menuDoc && newDocName) {
      setRenameModalOpen(false);

      setNewDocName("");

      setSnackbar({
        open: true,
        message: "Document renommé",
        severity: "success",
      });
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedDocs.length > 0) {
        const response = await Promise.all(
          selectedDocs.map((id) => deleteDocument(id)),
        );

        // Invalider le cache Redux
        dispatch(invalidateDocsCache());

        if (currentFolder) {
          dispatch(invalidateFolderDocumentsCache(currentFolder.id));
        }

        setSelectedDocs([]);

        setDeleteModalOpen(false);

        setSnackbar({
          open: true,
          message: `${selectedDocs.length} élément(s) supprimé(s)`,
          severity: "info",
        });
      } else if (menuDoc) {
        const response = await deleteDocument(menuDoc.id);

        // Invalider le cache Redux
        dispatch(invalidateDocsCache());

        if (currentFolder) {
          dispatch(invalidateFolderDocumentsCache(currentFolder.id));
        }

        setDeleteModalOpen(false);

        setSnackbar({
          open: true,
          message: "Document supprimé",
          severity: "info",
        });
      }
    } catch {
      setSnackbar({
        open: true,
        message: "Erreur lors de la suppression",
        severity: "error",
      });
    }
  };

  const handleDownload = async (doc: Document) => {
    try {
      setSnackbar({
        open: true,
        message: `Téléchargement de ${doc.fileName}...`,
        severity: "info",
      });

      await downloadDocument(doc.id, doc.fileName);
    } catch {
      setSnackbar({
        open: true,
        message: "Erreur lors du téléchargement",
        severity: "error",
      });
    }
  };

  const handleDownloadFromViewer = () => {
    if (selectedDoc) {
      handleDownload(selectedDoc);
    }
  };

  const handleUpload = async (data: UploadFormData) => {
    if (!data.files || data.files.length === 0) {
      setSnackbar({
        open: true,
        message: "Veuillez sélectionner un fichier",
        severity: "error",
      });

      return;
    }

    try {
      setIsLoadingFiles(true);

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

        // Rafraîchir la liste des documents après l'upload
        await refetch();

        setIsLoadingFiles(false);

        setUploadModalOpen(false);

        setSnackbar({
          open: true,
          message: data.useAI
            ? "Document importé avec succès. L'IA analyse le contenu..."
            : "Document importé avec succès",
          severity: "success",
        });
      } else {
        setIsLoadingFiles(true);

        setIsBatchUploading(true);

        const res = await uploadService.uploadMulti({
          files: data.files,
          sourceType: data.sourceType,
          planId: data.planId || undefined,
        });

        dispatch(registerBatch(res));

        // Invalider le cache après upload multiple
        dispatch(invalidateDocsCache());

        if (currentFolder) {
          dispatch(invalidateFolderDocumentsCache(currentFolder.id));
        }

        setIsLoadingFiles(false);

        setUploadModalOpen(false);

        setSnackbar({
          open: true,
          message: "Batch créé, analyse IA en cours...",
          severity: "success",
        });

        router.push(`/ged/uploads/batch/${res.batchId}`);
      }
    } catch (error) {
      console.error("Upload error:", error);

      setSnackbar({
        open: true,
        message: "Erreur lors de l'import du document",
        severity: "error",
      });
    } finally {
      setIsBatchUploading(false);
    }
  };

  const handleQuickShare = async (data: QuickShareFormData) => {
    // 1. Validation
    if (!data.files || data.files.length === 0) {
      setSnackbar({
        open: true,
        message: "Veuillez sélectionner un fichier",
        severity: "error",
      });

      return;
    }

    try {
      // 2. Activer le loader AVANT tout
      setIsLoadingFiles(true);

      setIsBatchUploading(true);

      // 3. Partager le document
      await quickShareDocument({
        files: data.files,
        recipients: data.recipients,
      });

      // 4. Rafraîchir la liste (pendant que le loader est actif)
      await refetch();

      // 5. Fermer le modal APRÈS le refetch
      setUploadModalOpen(false);

      // 6. Afficher le message de succès
      setSnackbar({
        open: true,
        message: "Document(s) partagé(s) avec succès",
        severity: "success",
      });
    } catch (error) {
      console.error("Quick share error:", error);

      // En cas d'erreur, afficher le message mais garder le modal ouvert
      setSnackbar({
        open: true,
        message: "Erreur lors du partage du document",
        severity: "error",
      });
    } finally {
      // 7. Désactiver les loaders à la fin (succès ou erreur)
      setIsLoadingFiles(false);

      setIsBatchUploading(false);
    }
  };

  const handleShare = () => {
    setShareModalOpen(false);

    setSnackbar({
      open: true,
      message: "Document partagé",
      severity: "success",
    });
  };

  const handleTeamShare = (doc: Document) => {
    // Convertir Document vers APIDocument
    const apiDoc: APIDocument = doc as any;

    setSelectedDocForTeamShare(apiDoc);

    setEnhancedShareModalOpen(true);
  };

  const handleTeamShareSuccess = () => {
    // Invalider le cache Redux
    dispatch(invalidateDocsCache());

    if (currentFolder) {
      dispatch(invalidateFolderDocumentsCache(currentFolder.id));
    }

    setSnackbar({
      open: true,
      message: "✅ Document partagé avec succès",
      severity: "success",
    });

    setEnhancedShareModalOpen(false);

    refetch();
  };

  const handleCopyLink = (doc: Document) => {
    navigator.clipboard.writeText(`https://ngsa.com/docs/${doc.id}`);

    setSnackbar({ open: true, message: "Lien copié", severity: "success" });
  };

  // ============================================

  // COMPUTED STATS (based on actual documents)

  // ============================================

  // Calculate storage data by file type
  const storageData = React.useMemo(() => {
    const typeMap: Record<string, number> = {};

    documents.forEach((doc) => {
      const mimeType = doc.mimeType || doc.fileType || "other";

      let category = "Autres";

      if (mimeType.includes("pdf")) category = "PDF";
      else if (mimeType.includes("image")) category = "Images";
      else if (mimeType.includes("video")) category = "Vidéos";
      else if (mimeType.includes("word") || mimeType.includes("document"))
        category = "Documents";
      else if (mimeType.includes("sheet") || mimeType.includes("excel"))
        category = "Tableurs";

      typeMap[category] = (typeMap[category] || 0) + (doc.fileSize || 0);
    });

    const total = Object.values(typeMap).reduce((a, b) => a + b, 0) || 1;

    const colors = [
      "#3385F0",
      "#099F69",
      "#F68D2A",
      "#A641FA",
      "#0DA6D6",
      "#77878F",
    ];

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
      const cat = doc.category || "AUTRE";

      catMap[cat] = (catMap[cat] || 0) + 1;
    });

    return Object.entries(catMap)

      .map(([name, count]) => ({
        name,
        count,
        color: categoryColors[name] || "#77878F",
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
  const stats: StatItem[] = [
    {
      label: "Total Documents",
      value: meta?.total?.toString() || documents.length.toString(),
      icon: <InsertDriveFile />,
      color: "#3385F0",
    },
    {
      label: "Dossiers",
      value: folders.length.toString(),
      icon: <FolderIcon />,
      color: "#F68D2A",
    },
    {
      label: "Espace utilisé",
      value: formatFileSize(totalStorageUsed),
      icon: <CloudUpload />,
      color: "#099F69",
    },
    {
      label: "Partagés avec moi",
      value: String(userSharedMeta.total || 0),
      icon: <Share />,
      color: "#A641FA",
    },
  ];

  // ============================================

  // DRAG & DROP HANDLERS

  // ============================================
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();

    e.stopPropagation();

    setDragCounter((prev) => prev + 1);

    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDraggingOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();

    e.stopPropagation();

    setDragCounter((prev) => {
      const newCounter = prev - 1;

      if (newCounter === 0) {
        setIsDraggingOver(false);
      }

      return newCounter;
    });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();

    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();

      e.stopPropagation();

      setIsDraggingOver(false);

      setDragCounter(0);

      if (isBatchUploading) return;

      // Function to recursively extract files from DataTransferItems
      const extractFilesFromItems = async (
        items: DataTransferItemList,
      ): Promise<File[]> => {
        const files: File[] = [];

        for (let i = 0; i < items.length; i++) {
          const item = items[i];

          if (item.kind === "file") {
            const entry = item.webkitGetAsEntry();

            if (entry) {
              if (entry.isFile) {
                const file = item.getAsFile();

                if (file) {
                  files.push(file);
                }
              } else if (entry.isDirectory) {
                // Recursively read directory contents
                const dirFiles = await readDirectoryEntry(
                  entry as FileSystemDirectoryEntry,
                );

                files.push(...dirFiles);
              }
            }
          }
        }

        return files;
      };

      // Function to read directory contents recursively
      const readDirectoryEntry = async (
        directoryEntry: FileSystemDirectoryEntry,
      ): Promise<File[]> => {
        const files: File[] = [];

        const reader = directoryEntry.createReader();

        const readEntries = async (): Promise<void> => {
          const entries = await new Promise<FileSystemEntry[]>(
            (resolve, reject) => {
              reader.readEntries(resolve, reject);
            },
          );

          for (const entry of entries) {
            if (entry.isFile) {
              const file = await new Promise<File>((resolve, reject) => {
                (entry as FileSystemFileEntry).file(resolve, reject);
              });

              files.push(file);
            } else if (entry.isDirectory) {
              const dirFiles = await readDirectoryEntry(
                entry as FileSystemDirectoryEntry,
              );

              files.push(...dirFiles);
            }
          }

          // Continue reading if there might be more entries
          if (entries.length > 0) {
            await readEntries();
          }
        };

        await readEntries();

        return files;
      };

      // Show loader while processing files
      setIsLoadingFiles(true);

      try {
        // Extract files from dropped items (handles both files and directories)
        const allFiles = await extractFilesFromItems(e.dataTransfer.items);

        if (allFiles.length === 0) return;

        setUploadFiles(allFiles);

        setUploadModalOpen(true);
      } finally {
        setIsLoadingFiles(false);
      }
    },
    [isBatchUploading, contentViewType],
  );

  // ============================================

  // RENDER

  // ============================================
  return (
    <PageTransition>
      <LoadingOverlay
        open={isLoadingFiles}
        message="Traitement des fichiers..."
      />

      <Box
        sx={{
          p: { xs: 2, md: 3 },
          maxWidth: 1600,
          mx: "auto",
          position: "relative",
        }}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Overlay de drag & drop */}

        {isDraggingOver && (
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              bgcolor: alpha("#2196F3", 0.1),
              backdropFilter: "blur(4px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <Paper
              sx={{
                p: 6,
                textAlign: "center",
                bgcolor: "background.paper",
                borderRadius: 4,
                border: "3px dashed",
                borderColor: "primary.main",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
              }}
            >
              <CloudUpload
                sx={{ fontSize: 80, color: "primary.main", mb: 2 }}
              />

              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                Déposez vos fichiers ici
              </Typography>

              <Typography variant="body1" color="text.secondary">
                {contentViewType === "folders"
                  ? `Les documents seront ajoutés au dossier : ${breadcrumbs.map((b) => b.name).join(" / ") || "Racine"}`
                  : "Les documents seront analysés "}
              </Typography>
            </Paper>
          </Box>
        )}

        {/* Header */}

        <FadeIn delay={0}>
          <PageHeader
            title="Gestion Électronique des Documents"
            description="Organisez, recherchez et partagez vos documents"
            actions={[
              {
                label: "suivi analyse IA",
                icon: hasActiveBatch ? (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Tête du robot */}
                    <rect
                      x="25"
                      y="20"
                      width="50"
                      height="40"
                      rx="10"
                      fill="#7c3aed"
                    >
                      <animate
                        attributeName="y"
                        values="20;17;20"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    {/* Antenne */}
                    <line
                      x1="50"
                      y1="20"
                      x2="50"
                      y2="10"
                      stroke="#7c3aed"
                      strokeWidth="3"
                      strokeLinecap="round"
                    >
                      <animate
                        attributeName="y1"
                        values="20;17;20"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="y2"
                        values="10;7;10"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </line>
                    <circle cx="50" cy="8" r="4" fill="#f59e0b">
                      <animate
                        attributeName="cy"
                        values="8;5;8"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="1;0.4;1"
                        dur="0.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    {/* Œil gauche */}
                    <circle cx="38" cy="38" r="5" fill="white">
                      <animate
                        attributeName="cy"
                        values="38;35;38"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="38" cy="38" r="2.5" fill="#1e1b4b">
                      <animate
                        attributeName="cy"
                        values="38;35;38"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="cx"
                        values="38;40;36;38"
                        dur="2.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    {/* Œil droit */}
                    <circle cx="62" cy="38" r="5" fill="white">
                      <animate
                        attributeName="cy"
                        values="38;35;38"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle cx="62" cy="38" r="2.5" fill="#1e1b4b">
                      <animate
                        attributeName="cy"
                        values="38;35;38"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="cx"
                        values="62;64;60;62"
                        dur="2.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    {/* Bouche — barre de scan */}
                    <rect
                      x="35"
                      y="48"
                      width="30"
                      height="4"
                      rx="2"
                      fill="#a78bfa"
                      opacity="0.8"
                    >
                      <animate
                        attributeName="y"
                        values="48;45;48"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="width"
                        values="30;20;30"
                        dur="1.2s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="x"
                        values="35;40;35"
                        dur="1.2s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    {/* Corps */}
                    <rect
                      x="30"
                      y="62"
                      width="40"
                      height="22"
                      rx="6"
                      fill="#7c3aed"
                      opacity="0.85"
                    >
                      <animate
                        attributeName="y"
                        values="62;59;62"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    {/* Bras gauche — en mouvement */}
                    <rect
                      x="12"
                      y="64"
                      width="16"
                      height="6"
                      rx="3"
                      fill="#7c3aed"
                      opacity="0.7"
                    >
                      <animate
                        attributeName="y"
                        values="64;61;64"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        values="-5 20 67;5 20 67;-5 20 67"
                        dur="1s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    {/* Bras droit — en mouvement */}
                    <rect
                      x="72"
                      y="64"
                      width="16"
                      height="6"
                      rx="3"
                      fill="#7c3aed"
                      opacity="0.7"
                    >
                      <animate
                        attributeName="y"
                        values="64;61;64"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        values="5 80 67;-5 80 67;5 80 67"
                        dur="1s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    {/* Écran sur le corps — données qui défilent */}
                    <rect
                      x="37"
                      y="66"
                      width="26"
                      height="14"
                      rx="2"
                      fill="#1e1b4b"
                      opacity="0.6"
                    >
                      <animate
                        attributeName="y"
                        values="66;63;66"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    <rect
                      x="40"
                      y="69"
                      width="12"
                      height="2"
                      rx="1"
                      fill="#34d399"
                    >
                      <animate
                        attributeName="y"
                        values="69;66;69"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="width"
                        values="12;18;8;12"
                        dur="0.9s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    <rect
                      x="40"
                      y="73"
                      width="18"
                      height="2"
                      rx="1"
                      fill="#34d399"
                      opacity="0.6"
                    >
                      <animate
                        attributeName="y"
                        values="73;70;73"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="width"
                        values="18;10;16;18"
                        dur="0.7s"
                        repeatCount="indefinite"
                      />
                    </rect>
                  </svg>
                ) : (
                  <CloudUpload />
                ),
                variant: "outlined",
                onClick: () => router.push("/ged/uploads"),
                loading: false,
                tooltip: hasActiveBatch
                  ? "Analyse IA en cours — cliquez pour voir la progression"
                  : "Voir le suivi des analyses IA de vos documents",
              },
              {
                label: "Nouveau dossier",
                icon: <CreateNewFolder />,
                variant: "outlined",
                onClick: handleCreateFolder,
                loading: false,
                tooltip:
                  "Créer un nouveau dossier pour organiser vos documents",
              },
              {
                label: "Importer",
                icon: <CloudUpload />,
                variant: "contained",
                onClick: () => setUploadModalOpen(true),
                loading: isLoadingFiles,
                tooltip:
                  "Importer un ou plusieurs documents depuis votre ordinateur",
              },
            ]}
          />
        </FadeIn>

        {/* Stats - Composant réutilisable */}

        <FullModeOnly animation="collapse">
          <DocumentsStats stats={stats} isLoading={isLoading} />
        </FullModeOnly>

        {/* Navigation contextuelle avec fil d'Ariane */}

        {contentViewType === "folders" && (
          <FadeIn delay={0.15}>
            <PageNavigation
              breadcrumbs={[
                {
                  label: "GED",
                  path: "/ged/documents",
                  icon: <Home fontSize="small" />,
                },
                ...breadcrumbs.map((folder) => ({
                  label: folder.name,
                  path: undefined,
                })),
              ]}
              showBackButton={!!currentFolder}
              onBack={() => {
                if (currentFolder?.parent?.id) {
                  navigateToFolder(currentFolder.parent.id);
                } else {
                  navigateToFolder(null);
                }
              }}
            />
          </FadeIn>
        )}

        {/* Main Content - Full width in Essential mode */}

        <FadeIn delay={0.2} direction="up">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: isEssential
                ? "1fr"
                : { xs: "1fr", lg: "1fr 320px" },
              gap: 3,
            }}
          >
            {/* Documents List */}

            <Paper sx={{ overflow: activeTab === 4 ? "visible" : "hidden" }}>
              {/* Toolbar - Composant réutilisable */}

              <DocumentsToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                activeFiltersCount={activeFiltersCount}
                onOpenFilters={() => setFilterModalOpen(true)}
                contentViewType={contentViewType}
                onContentViewTypeChange={setContentViewType}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                foldersCount={folders.length}
                documentsCount={meta?.total || documents.length}
                selectedCount={selectedDocs.length}
                onDeleteSelected={() => setDeleteModalOpen(true)}
              />

              {/* Affichage conditionnel : Dossiers ou Documents */}

              {contentViewType === "folders" ? (
                /* Vue Dossiers + Documents (List ou Grid selon viewMode) */

                viewMode === "grid" ? (
                  <FolderContentView
                    folders={folders}
                    documents={folderDocuments}
                    isLoading={isFoldersLoading}
                    onFolderClick={handleFolderClick}
                    onDocumentClick={handleViewDoc}
                    onFolderEdit={handleEditFolder}
                    onFolderDelete={handleDeleteFolder}
                    onCreateSubFolder={handleCreateSubFolder}
                    onDocumentDownload={handleDownload}
                    onDocumentShare={(doc) => handleTeamShare(doc as any)}
                    onDocumentDelete={(doc) => {
                      setSelectedDoc(doc as any);

                      setDeleteModalOpen(true);
                    }}
                    onDocumentMove={handleDocumentMove}
                    onDocumentAddToFolder={handleDocumentAddToFolder}
                    onDocumentRemoveFromFolder={handleDocumentRemoveFromFolder}
                    onFolderDrop={handleFolderDrop}
                  />
                ) : (
                  <FolderListView
                    folders={folders}
                    documents={folderDocuments}
                    isLoading={isFoldersLoading}
                    currentFolderId={currentFolder?.id}
                    onFolderClick={handleFolderClick}
                    onDocumentClick={handleViewDoc}
                    onFolderEdit={handleEditFolder}
                    onFolderDelete={handleDeleteFolder}
                    onCreateSubFolder={handleCreateSubFolder}
                    onDocumentDownload={handleDownload}
                    onDocumentShare={(doc) => handleTeamShare(doc as any)}
                    onDocumentDelete={(doc) => {
                      setSelectedDoc(doc as any);

                      setDeleteModalOpen(true);
                    }}
                    onDocumentMove={handleDocumentMove}
                    onDocumentAddToFolder={handleDocumentAddToFolder}
                    onDocumentRemoveFromFolder={handleDocumentRemoveFromFolder}
                    onFolderDrop={handleFolderDrop}
                  />
                )
              ) : (
                /* Vue Documents */

                <>
                  {/* Tabs - Hidden in Essential mode */}

                  {!isEssential && (
                    <Box
                      sx={{
                        px: 2,
                        borderBottom: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Tabs
                        value={activeTab}
                        onChange={(_, v) => setActiveTab(v)}
                      >
                        <Tooltip
                          title="Afficher tous vos documents"
                          arrow
                          placement="top"
                        >
                          <Tab label="Tous" />
                        </Tooltip>

                        <Tooltip
                          title="Documents consultés ou modifiés récemment"
                          arrow
                          placement="top"
                        >
                          <Tab label="Récents" />
                        </Tooltip>

                        <Tooltip
                          title="Documents marqués comme favoris"
                          arrow
                          placement="top"
                        >
                          <Tab label="Favoris" />
                        </Tooltip>

                        <Tooltip
                          title="Documents partagés directement avec vous par d'autres utilisateurs"
                          arrow
                          placement="top"
                        >
                          <Tab
                            label={
                              <Badge
                                badgeContent={unreadCountUserDocument}
                                color="error"
                                max={99}
                                invisible={unreadCountUserDocument <= 0}
                                overlap="rectangular"
                                anchorOrigin={{
                                  vertical: "top",
                                  horizontal: "right",
                                }}
                                sx={{
                                  "& .MuiBadge-badge": {
                                    fontSize: "10px",
                                    height: "18px",
                                    minWidth: "18px",
                                    padding: "0 6px",
                                    fontWeight: 700,
                                    borderRadius: "999px",
                                    border: "2px solid",
                                    borderColor: "background.paper",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
                                  },
                                }}
                              >
                                <Box sx={{ px: 0.5 }}>
                                  <span>Partagés</span>
                                </Box>
                              </Badge>
                            }
                          />
                        </Tooltip>

                        <Tooltip
                          title="Documents partagés avec vos équipes"
                          arrow
                          placement="top"
                        >
                          <Tab
                            label={
                              <Badge
                                badgeContent={unreadCountTeamDocument}
                                color="error"
                                max={99}
                                invisible={unreadCountTeamDocument <= 0}
                                overlap="rectangular"
                                anchorOrigin={{
                                  vertical: "top",
                                  horizontal: "right",
                                }}
                                sx={{
                                  "& .MuiBadge-badge": {
                                    fontSize: "10px",
                                    height: "18px",
                                    minWidth: "18px",
                                    padding: "0 6px",
                                    fontWeight: 700,
                                    borderRadius: "999px",
                                    border: "2px solid",
                                    borderColor: "background.paper",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
                                  },
                                }}
                              >
                                <Box sx={{ px: 0.5 }}>
                                  <span>Reçus par équipe</span>
                                </Box>
                              </Badge>
                            }
                          />
                        </Tooltip>
                      </Tabs>
                    </Box>
                  )}

                  {/* Vue des partages d'équipes */}

                  {activeTab === 4 && token && companyId && (
                    <Box sx={{ p: 2 }}>
                      <TeamSharedDocumentsView
                        companyId={companyId}
                        token={token}
                        onDocumentClick={handleDocumentTeamTableClick}
                      />
                    </Box>
                  )}

                  {/* Table ou Grid - Hidden when Team Shares tab is active */}

                  {activeTab !== 4 &&
                    (viewMode === "grid" ? (
                      <DocumentGridView
                        documents={displayedDocuments}
                        isLoading={displayedLoading}
                        onDocumentClick={handleViewDoc}
                        onDocumentView={handleViewDoc}
                        onDocumentDownload={handleDownload}
                        onDocumentShare={(doc) => handleTeamShare(doc as any)}
                        onDocumentDelete={(doc) => {
                          setSelectedDoc(doc as any);

                          setDeleteModalOpen(true);
                        }}
                        onToggleFavorite={handleToggleStar}
                      />
                    ) : (
                      <DocumentsTable
                        documents={displayedDocuments}
                        selectedDocs={selectedDocs}
                        isLoading={displayedLoading}
                        isPaginating={isPaginating}
                        error={displayedError}
                        pagination={activeTab === 3 ? sharedPagination : meta}
                        onPageChange={(newPage) => {
                          setIsPaginating(true);

                          setPage(newPage);

                          setTimeout(() => setIsPaginating(false), 500);
                        }}
                        onRowsPerPageChange={(newRowsPerPage) => {
                          setIsPaginating(true);

                          setRowsPerPage(newRowsPerPage);

                          setPage(0);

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
                    ))}
                </>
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
                onCategoryClick={(cat) =>
                  setSnackbar({
                    open: true,
                    message: `Catégorie: ${cat}`,
                    severity: "info",
                  })
                }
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
          onEdit={(doc) => {
            setSelectedDoc(doc);

            setEditModalOpen(true);
          }}
          onShare={(doc) => {
            handleTeamShare(doc);
          }}
          onMove={(doc) => handleDocumentMove(doc)}
          onCopyLink={handleCopyLink}
          onDelete={() => setDeleteModalOpen(true)}
        />

        {/* View Modal */}

        <DocumentViewModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          document={selectedDoc}
          onDownload={(doc) => {
            handleDownload(doc);

            setViewModalOpen(false);
          }}
          onShare={(doc) => {
            setViewModalOpen(false);

            handleTeamShare(doc);
          }}
          onEdit={(doc) => {
            setViewModalOpen(false);

            setSelectedDoc(doc);

            setEditModalOpen(true);
          }}
        />

        {/* Upload Modal */}

        <DocumentUploadModal
          open={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          onSubmit={handleUpload}
          onQuickShareSubmit={handleQuickShare}
          categories={categoryOptions}
          availableUsers={users?.map(formatUserForDisplay)}
          sourceTypes={sourceTypeOptions}
          plans={planOptions}
          isUploading={isUploading || isBatchUploading}
          uploadFiles={uploadFiles}
        />

        {/* Share Modal - Ancien système */}

        <DocumentShareModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          document={selectedDoc || menuDoc}
          onCreateShareLink={async (documentId, expiresAt) => {
            return await createShareLink({
              id: documentId,
              data: { expiresAt },
            });
          }}
          onShareWithUsers={async (data) => {
            await shareWithUsers(data);

            // Invalider le cache Redux
            dispatch(invalidateDocsCache());

            if (currentFolder) {
              dispatch(invalidateFolderDocumentsCache(currentFolder.id));
            }

            // Rafraîchir les listes ("Tous" + "Partagés")
            await refetch();

            await refetchShared();
          }}
          onDeletePermission={async (permissionId) => {
            try {
              await documentService.deletePermission(permissionId);

              // Invalider le cache Redux
              dispatch(invalidateDocsCache());

              if (currentFolder) {
                dispatch(invalidateFolderDocumentsCache(currentFolder.id));
              }

              await refetch();

              setSnackbar({
                open: true,
                message: "Accès révoqué avec succès",
                severity: "success",
              });
            } catch (error) {
              setSnackbar({
                open: true,
                message: "Erreur lors de la révocation",
                severity: "error",
              });
            }
          }}
          availableUsers={users?.map(formatUserForDisplay)}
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
              return await createShareLink({
                id: documentId,
                data: { expiresAt },
              });
            }}
          />
        )}

        {/* Edit Modal */}

        <DocumentEditModal
          open={editModalOpen}
          document={selectedDoc}
          onClose={() => setEditModalOpen(false)}
          onSuccess={() => {
            // Invalider le cache Redux
            dispatch(invalidateDocsCache());

            if (currentFolder) {
              dispatch(invalidateFolderDocumentsCache(currentFolder.id));
            }

            refetch();

            setSnackbar({
              open: true,
              message: "Document modifié avec succès",
              severity: "success",
            });
          }}
        />

        {/* Delete Confirmation */}

        <ConfirmDialog
          open={deleteModalOpen}
          title="Confirmer la suppression"
          message={
            folderToDelete
              ? `Êtes-vous sûr de vouloir supprimer le dossier "${folderToDelete.name}" ? Cette action est irréversible.`
              : selectedDocs.length > 0
                ? `Êtes-vous sûr de vouloir supprimer ${selectedDocs.length} élément(s) ? Cette action est irréversible.`
                : `Êtes-vous sûr de vouloir supprimer "${menuDoc?.fileName}" ? Cette action est irréversible.`
          }
          confirmLabel="Supprimer"
          confirmColor="error"
          onConfirm={folderToDelete ? handleConfirmDeleteFolder : handleDelete}
          onCancel={() => {
            setDeleteModalOpen(false);

            setFolderToDelete(null);
          }}
        />

        {/* Folder Form Modal (Create/Edit) */}

        <FolderFormModal
          open={folderFormModalOpen}
          onClose={() => {
            setFolderFormModalOpen(false);

            setSelectedFolder(null);

            setParentFolderForCreation(null);
          }}
          onSubmit={handleSubmitFolder}
          folder={selectedFolder}
          parentFolder={parentFolderForCreation}
          departments={[]} // TODO: Charger les départements depuis l'API
          isLoading={isFoldersLoading}
        />

        {/* Rename Modal */}

        <Dialog
          open={renameModalOpen}
          onClose={() => setRenameModalOpen(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box component="span" sx={{ fontWeight: 600 }}>
              Renommer
            </Box>

            <Tooltip title="Fermer" arrow>
              <IconButton onClick={() => setRenameModalOpen(false)}>
                <Close />
              </IconButton>
            </Tooltip>
          </DialogTitle>

          <DialogContent dividers>
            <TextField
              label="Nouveau nom"
              fullWidth
              value={newDocName}
              onChange={(e) => setNewDocName(e.target.value)}
              autoFocus
              sx={{ mt: 1 }}
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Tooltip title="Annuler le renommage" arrow>
              <Button onClick={() => setRenameModalOpen(false)}>Annuler</Button>
            </Tooltip>

            <Tooltip title="Confirmer le nouveau nom du document" arrow>
              <Button
                variant="contained"
                onClick={handleRename}
                disabled={!newDocName}
              >
                Renommer
              </Button>
            </Tooltip>
          </DialogActions>
        </Dialog>

        {/* Move to Folder Modal */}

        <MoveToFolderModal
          open={moveModalOpen}
          onClose={() => {
            setMoveModalOpen(false);

            setDocumentsToMove([]);
          }}
          onConfirm={handleMoveConfirm}
          documents={documentsToMove}
          currentFolderId={currentFolder?.id}
          mode="move"
        />

        {/* Filter Modal - Advanced GED Filters */}

        <Dialog
          open={filterModalOpen}
          onClose={() => setFilterModalOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box>
              <Box component="span" sx={{ fontWeight: 600 }}>
                Filtres avancés
              </Box>

              {activeFiltersCount > 0 && (
                <Chip
                  size="small"
                  label={`${activeFiltersCount} actif${activeFiltersCount > 1 ? "s" : ""}`}
                  color="primary"
                  sx={{ ml: 1.5 }}
                />
              )}
            </Box>

            <Tooltip title="Fermer les filtres" arrow>
              <IconButton onClick={() => setFilterModalOpen(false)}>
                <Close />
              </IconButton>
            </Tooltip>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={3} sx={{ pt: 1 }}>
              {/* Catégories - Choix multiple */}

              <FormControl fullWidth size="small">
                <InputLabel>Catégories</InputLabel>

                <Select
                  multiple
                  value={filterCategories}
                  onChange={(e) =>
                    setFilterCategories(
                      typeof e.target.value === "string"
                        ? e.target.value.split(",")
                        : e.target.value,
                    )
                  }
                  input={<OutlinedInput label="Catégories" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip
                          key={value}
                          label={value}
                          size="small"
                          sx={{
                            bgcolor: categoryColors[value] + "20",
                            color: categoryColors[value],
                          }}
                        />
                      ))}
                    </Box>
                  )}
                >
                  {categoryOptions.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      <Checkbox
                        checked={filterCategories.indexOf(cat) > -1}
                        size="small"
                      />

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
                  onChange={(e) => setFilterYear(e.target.value as number | "")}
                  label="Année de publication"
                >
                  <MenuItem value="">Toutes les années</MenuItem>

                  {yearOptions.map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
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
                      sx={{ bgcolor: "primary.light", color: "primary.dark" }}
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
                value={mockAuthors.find((a) => a.id === filterAuthor) || null}
                onChange={(_, newValue) => setFilterAuthor(newValue?.id || "")}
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
                value={
                  mockCompanies.find((c) => c.id === filterCompany) || null
                }
                onChange={(_, newValue) => setFilterCompany(newValue?.id || "")}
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
                value={mockRoadmaps.filter((r) =>
                  filterRoadmaps.includes(r.id),
                )}
                onChange={(_, newValue) =>
                  setFilterRoadmaps(newValue.map((v) => v.id))
                }
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.id}
                      label={option.name}
                      size="small"
                      sx={{ bgcolor: "#A641FA20", color: "#A641FA" }}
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
                  onChange={(e) =>
                    setFilterExtensions(
                      typeof e.target.value === "string"
                        ? e.target.value.split(",")
                        : e.target.value,
                    )
                  }
                  input={<OutlinedInput label="Extensions de fichier" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((value) => {
                        const ext = extensionOptions.find(
                          (e) => e.value === value,
                        );

                        return (
                          <Chip
                            key={value}
                            label={ext?.label || value}
                            size="small"
                          />
                        );
                      })}
                    </Box>
                  )}
                >
                  {extensionOptions.map((ext) => (
                    <MenuItem key={ext.value} value={ext.value}>
                      <Checkbox
                        checked={filterExtensions.indexOf(ext.value) > -1}
                        size="small"
                      />

                      <ListItemText primary={ext.label} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Séparateur pour le tri */}

              <Box
                sx={{
                  borderTop: "1px solid",
                  borderColor: "divider",
                  pt: 2,
                  mt: 1,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 1.5, display: "block" }}
                >
                  Options de tri
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 2,
                  }}
                >
                  <FormControl fullWidth size="small">
                    <InputLabel>Trier par</InputLabel>

                    <Select
                      label="Trier par"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as typeof sortBy)
                      }
                    >
                      <MenuItem value="createdAt">Date de création</MenuItem>

                      <MenuItem value="updatedAt">
                        Date de modification
                      </MenuItem>

                      <MenuItem value="fileName">Nom</MenuItem>

                      <MenuItem value="fileSize">Taille</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small">
                    <InputLabel>Ordre</InputLabel>

                    <Select
                      label="Ordre"
                      value={sortDirection}
                      onChange={(e) =>
                        setSortDirection(e.target.value as "ASC" | "DESC")
                      }
                    >
                      <MenuItem value="DESC">Décroissant</MenuItem>

                      <MenuItem value="ASC">Croissant</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, justifyContent: "space-between" }}>
            <Tooltip
              title="Supprimer tous les filtres et revenir aux paramètres par défaut"
              arrow
            >
              <Button
                color="inherit"
                onClick={() => {
                  setFilterCategories([]);

                  setFilterYear("");

                  setFilterTags([]);

                  setFilterAuthor("");

                  setFilterCompany("");

                  setFilterRoadmaps([]);

                  setFilterExtensions([]);

                  setSortBy("createdAt");

                  setSortDirection("DESC");

                  setPage(0);
                }}
              >
                Réinitialiser tout
              </Button>
            </Tooltip>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Tooltip title="Fermer sans appliquer les modifications" arrow>
                <Button onClick={() => setFilterModalOpen(false)}>
                  Annuler
                </Button>
              </Tooltip>

              <Tooltip
                title="Appliquer les filtres sélectionnés à la liste de documents"
                arrow
              >
                <Button
                  variant="contained"
                  onClick={() => {
                    setPage(0);

                    setFilterModalOpen(false);
                  }}
                >
                  Appliquer les filtres
                </Button>
              </Tooltip>
            </Box>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Document Preview Dialog */}

        <Dialog
          open={previewModalOpen}
          onClose={() => setPreviewModalOpen(false)}
          maxWidth="lg"
          fullWidth
          PaperProps={{
            sx: {
              height: "90vh",
              maxHeight: "90vh",
            },
          }}
        >
          <DialogContent sx={{ p: 0, overflow: "hidden" }}>
            {selectedDoc && (
              <DocumentViewer
                fileUrl={selectedDoc.filePath || selectedDoc.filePath || "#"}
                fileName={selectedDoc.fileName}
                fileType={
                  selectedDoc.mimeType ||
                  selectedDoc.fileType ||
                  "application/octet-stream"
                }
                onClose={() => setPreviewModalOpen(false)}
                onDownload={handleDownloadFromViewer}
                allowEdit={
                  selectedDoc.mimeType?.includes("word") ||
                  selectedDoc.mimeType?.includes("excel") ||
                  selectedDoc.mimeType?.includes("powerpoint") ||
                  selectedDoc.fileType?.includes("doc") ||
                  selectedDoc.fileType?.includes("xls") ||
                  selectedDoc.fileType?.includes("ppt")
                }
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Loader */}

        {isLoadingFiles && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.8)",
              backdropFilter: "blur(4px)",
              zIndex: 9999,
            }}
          >
            <CircularProgress color="primary" />
          </motion.div>
        )}
      </Box>
    </PageTransition>
  );
}
