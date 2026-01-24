/**
 * @fileoverview Documents Table Component
 * Table view for documents with selection and actions
 */

"use client";

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  IconButton,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  LinearProgress,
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

function DocumentIcon({
  fileType,
  mimeType,
}: {
  fileType?: string;
  mimeType?: string;
}) {
  const type = fileType?.toLowerCase() || mimeType?.toLowerCase() || "";

  if (type.includes("pdf")) return <PictureAsPdf sx={{ color: "#D02241" }} />;
  if (
    type.includes("image") ||
    type.includes("png") ||
    type.includes("jpg") ||
    type.includes("jpeg")
  ) {
    return <Image sx={{ color: "#099F69" }} />;
  }
  if (type.includes("word") || type.includes("doc"))
    return <Description sx={{ color: "#3385F0" }} />;
  if (type.includes("folder") || type === "folder")
    return <Folder sx={{ color: "#F68D2A" }} />;

  return <InsertDriveFile sx={{ color: "#77878F" }} />;
}

// ============================================
// COMPONENT
// ============================================

export function DocumentsTable({
  documents,
  selectedDocs,
  isLoading,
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
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  size="small"
                  checked={
                    selectedDocs.length === documents.length &&
                    documents.length > 0
                  }
                  indeterminate={
                    selectedDocs.length > 0 &&
                    selectedDocs.length < documents.length
                  }
                  onChange={onSelectAll}
                />
              </TableCell>
              <TableCell>Nom</TableCell>
              <TableCell>Taille</TableCell>
              <TableCell>Categorie</TableCell>
              <TableCell>Créé le</TableCell>
              <TableCell>Modifié le</TableCell>
              <TableCell>Par</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {documents.map((doc) => (
              <TableRow
                key={doc.id}
                hover
                onClick={() => onViewDoc(doc)}
                sx={{
                  cursor: "pointer",
                  "&:hover": { bgcolor: "grey.50" },
                }}
              >
                <TableCell
                  padding="checkbox"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={selectedDocs.includes(doc.id)}
                    onChange={() => onSelectDoc(doc.id)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <DocumentIcon
                      fileType={doc.fileType}
                      mimeType={doc.mimeType}
                    />
                    <Box>
                      <Typography variant="body2" fontWeight={500}>
                        {doc.fileName}
                      </Typography>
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
                </TableCell>
                <TableCell>
                  <Chip
                    label={doc.category}
                    size="small"
                    sx={{
                      bgcolor: "#EAF3FD",
                      color: "#3385F0",
                      fontWeight: 500,
                      fontSize: "0.7rem",
                      height: 22,
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {doc.fileSize ? formatFileSize(doc.fileSize) : "-"}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {doc.createdAt
                      ? new Date(doc.createdAt).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {doc.updatedAt
                      ? new Date(doc.updatedAt).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </Typography>
                </TableCell>
                <TableCell>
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
                      {doc.createdBy?.nom || "Inconnu"}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                  <IconButton
                    size="small"
                    onClick={() => onToggleStar(doc)}
                    sx={{ color: doc.isFavorite ? "warning.main" : "grey.400" }}
                  >
                    {doc.isFavorite ? (
                      <Star fontSize="small" />
                    ) : (
                      <StarBorder fontSize="small" />
                    )}
                  </IconButton>
                  {onPreviewDoc && (
                    <IconButton
                      size="small"
                      onClick={() => onPreviewDoc(doc)}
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
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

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
            rowsPerPageOptions={[10, 20, 50, 100]}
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
