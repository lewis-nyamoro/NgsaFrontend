'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Chip,
  Avatar,
  IconButton,
  Skeleton,
  Alert,
  Paper,
  alpha,
  Tooltip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import {
  Description,
  PictureAsPdf,
  Image,
  VideoLibrary,
  InsertDriveFile,
  Download,
  Visibility,
  Groups,
  FolderShared,
} from '@mui/icons-material';
import { Document } from '@/types/document';
import { getDocumentsReceivedByTeams, TeamSharedDocument } from '@/services/documentShareService';

interface TeamSharedDocumentsViewProps {
  companyId: string;
  token: string;
  onDocumentClick?: (document: Document) => void;
}

export function TeamSharedDocumentsView({
  companyId,
  token,
  onDocumentClick,
}: TeamSharedDocumentsViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<TeamSharedDocument[]>([]);
  const [totalDocuments, setTotalDocuments] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  useEffect(() => {
    loadDocuments();
  }, [companyId, token]);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDocumentsReceivedByTeams({ companyId, token });
      if (response.success) {
        setDocuments(response.documents || []);
        setTotalDocuments(response.totalDocuments || 0);
      }
    } catch (err) {
      setError('Erreur lors du chargement des documents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getFileIcon = (mimeType: string, type: string) => {
    if (mimeType?.includes('pdf')) return <PictureAsPdf sx={{ fontSize: 20 }} />;
    if (mimeType?.includes('image')) return <Image sx={{ fontSize: 20 }} />;
    if (mimeType?.includes('video')) return <VideoLibrary sx={{ fontSize: 20 }} />;
    if (type === 'DOC' || type === 'DOCX') return <Description sx={{ fontSize: 20 }} />;
    return <InsertDriveFile sx={{ fontSize: 20 }} />;
  };

  const getFileTypeColor = (mimeType: string) => {
    if (mimeType?.includes('pdf')) return '#D02241';
    if (mimeType?.includes('image')) return '#099F69';
    if (mimeType?.includes('video')) return '#F68D2A';
    return '#3385F0';
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handlePageChange = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Documents paginés côté client
  const paginatedDocuments = documents.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Vue de chargement
  if (loading) {
    return (
      <Box>
        <Paper
          sx={{
            p: 3,
            mb: 3,
            background: `linear-gradient(135deg, ${alpha('#099F69', 0.1)} 0%, ${alpha('#3385F0', 0.1)} 100%)`,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Skeleton variant="circular" width={56} height={56} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width={200} height={32} />
              <Skeleton variant="text" width={300} height={20} />
            </Box>
          </Box>
        </Paper>
        <Paper sx={{ p: 2 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 1, borderRadius: 1 }} />
          ))}
        </Paper>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      {/* En-tête */}
      <Paper
        sx={{
          p: 3,
          mb: 3,
          background: `linear-gradient(135deg, ${alpha('#099F69', 0.1)} 0%, ${alpha('#3385F0', 0.1)} 100%)`,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: '#099F69', width: 56, height: 56 }}>
            <FolderShared sx={{ fontSize: 32 }} />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={700}>
              Documents reçus via mes équipes
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Documents partagés avec vous à travers vos équipes
            </Typography>
          </Box>
          <Chip
            label={`${totalDocuments} document${totalDocuments > 1 ? 's' : ''}`}
            color="primary"
            sx={{ fontWeight: 600 }}
          />
        </Box>
      </Paper>

      {/* Tableau des documents */}
      {documents.length === 0 ? (
        <Alert severity="info" icon={<Groups />}>
          Aucun document n'a été partagé avec vos équipes pour le moment.
        </Alert>
      ) : (
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Document</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Équipe</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Catégorie</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Taille</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Partagé le</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Par</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedDocuments.map((doc) => (
                  <TableRow
                    key={doc.id}
                    hover
                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: alpha('#099F69', 0.05) } }}
                    onClick={() => onDocumentClick?.(doc as Document)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: alpha(getFileTypeColor(doc.mimeType), 0.1),
                            color: getFileTypeColor(doc.mimeType),
                            width: 40,
                            height: 40,
                          }}
                        >
                          {getFileIcon(doc.mimeType, doc.type)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600} sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {doc.fileName}
                          </Typography>
                          {doc.summary && (
                            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                              {doc.summary}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<Groups sx={{ fontSize: 14 }} />}
                        label={doc.sharedViaTeam?.name || 'Équipe'}
                        size="small"
                        sx={{ bgcolor: alpha('#099F69', 0.1), color: '#099F69' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={doc.category || '-'}
                        size="small"
                        sx={{ bgcolor: alpha('#3385F0', 0.1), color: '#3385F0' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatFileSize(doc.fileSize)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(doc.sharedAt || doc.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 24, height: 24, fontSize: 12, bgcolor: '#3385F0' }}>
                          {doc.sharedBy?.nom?.charAt(0).toUpperCase() || doc.createdBy?.nom?.charAt(0).toUpperCase() || 'U'}
                        </Avatar>
                        <Typography variant="body2" color="text.secondary">
                          {doc.sharedBy?.nom || doc.createdBy?.nom || 'Inconnu'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <Tooltip title="Consulter">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDocumentClick?.(doc as Document);
                            }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Télécharger">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(doc.fileUrl, '_blank');
                            }}
                          >
                            <Download fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={totalDocuments}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
            labelRowsPerPage="Lignes par page"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </Paper>
      )}
    </Box>
  );
}
