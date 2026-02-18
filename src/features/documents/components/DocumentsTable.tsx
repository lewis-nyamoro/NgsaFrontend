/**
 * @fileoverview Documents Table Component
 * Table view for documents with selection and actions
 */

"use client";

import { useState, useEffect } from "react";
import {
  Box,
  TablePagination,
  IconButton,
  Typography,
  Avatar,
  Chip,
  Alert,
  LinearProgress,
  useTheme,
  alpha,
} from "@mui/material";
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
  FolderOpen,
  Visibility,
} from "@mui/icons-material";
import { Document, formatFileSize, PaginationMeta } from "../types";
import { TableSkeleton } from "@/components/common/loaders/TableSkeleton";
import { useDocuments } from "../hooks/useDocuments";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { markUserSharedDocumentAsRead } from "@/store/slices/sharedDocumentsSlice";
import { DataTable, type Column } from "@/components/common/tables/DataTable";

// ============================================
// TYPES
// ============================================

export interface DocumentsTableProps {
  documents: Document[];
  selectedDocs: string[];
  isLoading?: boolean;
  isPaginating?: boolean;
  error?: Error | null;
  // Pagination
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  // Actions
  onSelectAll: () => void;
  onSelectDoc: (id: string) => void;
  onViewDoc: (doc: Document) => void;
  onPreviewDoc?: (doc: Document) => void;
  onToggleStar: (doc: Document) => void;
  onDownload: (doc: Document) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, doc: Document) => void;
}

// ============================================
// HELPERS
// ============================================

/**
 * Détermine si un document doit être affiché comme "nouveau"
 * Utilise les propriétés isNew et isRead retournées par l'API
 * 
 * @param doc - Le document à vérifier
 * @returns true si le document est nouveau (isNew=true ou isRead=false)
 */
function isNewDocument(doc: Document): boolean {
  // Un document est considéré comme nouveau si:
  // 1. isNew est explicitement true (nouveau document)
  // 2. OU isRead est false (document non lu)
  return doc.isNew === true || doc.isRead === false;
}

function DocumentIcon({
  fileType,
  mimeType,
}: {
  fileType?: string;
  mimeType?: string;
}) {
  const type = fileType?.toLowerCase() || mimeType?.toLowerCase() || "";

  if (type.includes("pdf")) return <PictureAsPdf sx={{ color: 'error.main' }} />;
  if (
    type.includes("image") ||
    type.includes("png") ||
    type.includes("jpg") ||
    type.includes("jpeg")
  ) {
    return <Image sx={{ color: 'success.main' }} />;
  }
  if (type.includes("word") || type.includes("doc"))
    return <Description sx={{ color: 'info.main' }} />;
  if (type.includes("folder") || type === "folder")
    return <Folder sx={{ color: 'warning.main' }} />;

  return <InsertDriveFile sx={{ color: 'text.secondary' }} />;
}

// ============================================
// COMPONENT
// ============================================

export function DocumentsTable({
  documents,
  selectedDocs,
  isLoading = false,
  isPaginating = false,
  error,
  pagination,
  onPageChange,
  onRowsPerPageChange,
  onSelectAll,
  onSelectDoc,
  onViewDoc,
  onPreviewDoc,
  onToggleStar,
  onDownload,
  onMenuOpen,
}: DocumentsTableProps) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  // Mutations pour la mise à jour optimiste
  const { markAsSeen, markDocumentAsRead } = useDocuments({});

  // État local pour les documents avec mise à jour optimiste
  const [optimizedDocuments, setOptimizedDocuments] = useState<Document[]>(documents);

  const currentUser = useAppSelector((state) => state.auth.user);

  // Synchroniser avec les props documents
  useEffect(() => {
    setOptimizedDocuments(documents);
  }, [documents]);

  // Mise à jour optimiste locale d'un document
  const updateDocumentOptimistic = (docId: string, updates: Partial<Document>) => {
    setOptimizedDocuments(prevDocs => 
      prevDocs.map(doc => 
        doc.id === docId ? { ...doc, ...updates } : doc
      )
    );
  };

  // Fonction de gestion du clic avec mise à jour optimiste
  const handleViewDocWithOptimisticUpdate = async (doc: Document) => {
    // Appeler le callback original
    if (onViewDoc) {
      onViewDoc(doc);
    }

    if (!doc.isRead) {
      dispatch(markUserSharedDocumentAsRead({ id: doc.id }));
    }

    // Mise à jour optimiste immédiate
    if (doc.isNew) {
      updateDocumentOptimistic(doc.id, { isNew: false });
      
      // Appeler la mutation en arrière-plan
      try {
        await markAsSeen(doc.id);
      } catch (error) {
        // Rollback en cas d'erreur
        updateDocumentOptimistic(doc.id, { isNew: true });
      }
    }

    if (!doc.isRead) {
      updateDocumentOptimistic(doc.id, { isRead: true });
      
      // Appeler la mutation en arrière-plan
      try {
        await markDocumentAsRead(doc.id);
      } catch (error) {
        // Rollback en cas d'erreur
        updateDocumentOptimistic(doc.id, { isRead: false });
      }
    }
  };

  const handleSelectionChange = (nextSelectedIds: (string | number)[]) => {
    const next = nextSelectedIds.map(String);
    const prev = selectedDocs;

    if (next.length === 0 && prev.length > 0) {
      onSelectAll();
      return;
    }

    if (next.length === optimizedDocuments.length && prev.length !== optimizedDocuments.length) {
      onSelectAll();
      return;
    }

    const prevSet = new Set(prev);
    const nextSet = new Set(next);
    const toggles: string[] = [];

    for (const id of prevSet) {
      if (!nextSet.has(id)) toggles.push(id);
    }
    for (const id of nextSet) {
      if (!prevSet.has(id)) toggles.push(id);
    }

    toggles.forEach((id) => onSelectDoc(id));
  };

  const columns: Column<Document>[] = [
    {
      id: "name",
      label: "Nom",
      render: (doc) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <DocumentIcon fileType={doc.fileType} mimeType={doc.mimeType} />
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {isNewDocument(doc) && (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: 'success.main',
                  }}
                />
              )}
              <Typography
                variant="body2"
                fontWeight={isNewDocument(doc) ? 700 : 500}
                color={isNewDocument(doc) ? "primary.main" : "text.primary"}
              >
                {doc.fileName}
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                gap: 0.5,
                mt: 0.5,
                flexWrap: "wrap",
              }}
            >
              {doc.category && (
                <Chip
                  label={doc.category}
                  size="small"
                  sx={{ height: 18, fontSize: "0.65rem" }}
                />
              )}
              {doc.momentFort && (
                <Chip
                  label="Moment Fort"
                  size="small"
                  color="warning"
                  sx={{ height: 18, fontSize: "0.65rem" }}
                />
              )}
            </Box>
          </Box>
        </Box>
      ),
    },
    {
      id: "category",
      label: "Categorie",
      render: (doc) => (
        <Chip
          label={doc.category || "-"}
          size="small"
          sx={{
            bgcolor: alpha(theme.palette.primary.main, 0.08),
            color: theme.palette.primary.main,
            fontWeight: 500,
            fontSize: "0.7rem",
            height: 22,
          }}
        />
      ),
    },
    {
      id: "size",
      label: "Taille",
      render: (doc) => (
        <Typography variant="body2" color="text.secondary">
          {doc.fileSize ? formatFileSize(doc.fileSize) : "-"}
        </Typography>
      ),
    },
    {
      id: "createdAt",
      label: "Créé le",
      render: (doc) => (
        <Typography variant="body2" color="text.secondary">
          {doc.createdAt
            ? new Date(doc.createdAt).toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-"}
        </Typography>
      ),
    },
    {
      id: "updatedAt",
      label: "Modifié le",
      render: (doc) => (
        <Typography variant="body2" color="text.secondary">
          {doc.updatedAt
            ? new Date(doc.updatedAt).toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-"}
        </Typography>
      ),
    },
    {
      id: "createdBy",
      label: "Par",
      render: (doc) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar
            sx={{
              width: 24,
              height: 24,
              fontSize: "0.7rem",
              bgcolor: "primary.main",
            }}
          >
            {doc.createdBy?.nom?.charAt(0).toUpperCase() || "U"}
          </Avatar>
          <Typography variant="body2" color="text.secondary">
            {doc.createdBy?.nom?.charAt(0).toUpperCase() == currentUser?.nom?.charAt(0).toUpperCase() ? "Moi" :doc.createdBy?.nom?.charAt(0).toUpperCase()}
          </Typography>
        </Box>
      ),
    },
    {
      id: "actions",
      label: "Actions",
      align: "right",
      render: (doc) => (
        <Box onClick={(e) => e.stopPropagation()}>
          <IconButton
            size="small"
            onClick={() => onToggleStar(doc)}
            sx={{ color: doc.isFavorite ? "warning.main" : "grey.400" }}
          >
            {doc.isFavorite ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
          </IconButton>
          {onPreviewDoc && (
            <IconButton
              size="small"
              onClick={() => handleViewDocWithOptimisticUpdate(doc)}
              sx={{
                color: "primary.main",
                "&:hover": { bgcolor: "primary.lighter" },
              }}
            >
              <Visibility fontSize="small" />
            </IconButton>
          )}
          <IconButton size="small" onClick={() => onDownload(doc)}>
            <Download fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => onMenuOpen(e, doc)}>
            <MoreVert fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  // Loading state - Initial load
  if (isLoading && documents.length === 0) {
    return <TableSkeleton rows={10} columns={7} />;
  }

  // Error state
  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Erreur lors du chargement des documents: {error.message}
      </Alert>
    );
  }

  // Empty state
  if (!documents || documents.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          py: 8,
          px: 2,
        }}
      >
        <FolderOpen sx={{ fontSize: 64, color: "grey.300", mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Aucun document trouvé
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Commencez par importer votre premier document
        </Typography>
      </Box>
    );
  }
  return (
    <Box>
      {/* Linear Progress pour pagination */}
      {isPaginating && (
        <LinearProgress
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1,
          }}
        />
      )}
      <DataTable
        columns={columns}
        data={optimizedDocuments}
        keyExtractor={(doc) => `${doc.id} + ${doc.fileName} + ${doc.createdAt}`}
        onRowClick={handleViewDocWithOptimisticUpdate}
        selectable
        selectedIds={selectedDocs}
        onSelectionChange={handleSelectionChange}
        stickyHeader
        sx={{ mb: 0 }}
        rowSx={(doc) => ({
          cursor: "pointer",
          bgcolor: isNewDocument(doc)
            ? alpha(theme.palette.primary.main, 0.08)
            : "transparent",
          borderLeft: isNewDocument(doc) ? `4px solid ${theme.palette.primary.main}` : "none",
          "&:hover": { bgcolor: alpha(theme.palette.action.hover, 0.04) },
        })}
      />

      {/* Pagination */}
      {pagination && (
        <Box sx={{ position: "relative" }}>
          {isPaginating && (
            <LinearProgress
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
              }}
            />
          )}
          <TablePagination
            component="div"
            count={pagination.total}
            page={pagination.page}
            rowsPerPage={pagination.limit}
            onPageChange={(_, newPage) => onPageChange?.(newPage)}
            onRowsPerPageChange={(e) =>
              onRowsPerPageChange?.(parseInt(e.target.value, 10))
            }
            rowsPerPageOptions={[10, 25, 50, 100]}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
            }
            sx={{
              borderTop: "1px solid",
              borderColor: "divider",
              opacity: isPaginating ? 0.6 : 1,
              transition: "opacity 0.3s",
            }}
          />
        </Box>
      )}
    </Box>
  );
}
