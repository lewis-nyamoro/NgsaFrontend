'use client';

import { useMemo, useState, useEffect } from 'react';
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
import { Document, SharedDocumentsFilterParams } from '../types';
import { getDocumentsReceivedByTeams, TeamSharedDocument } from '@/services/documentShareService';
import { DataTable, Column } from '@/components/common/tables/DataTable';
import { useDocuments } from '../hooks/useDocuments';
import { useAppDispatch } from '@/store/hooks';
import {
  setTeamSharedDocuments,
  setTeamSharedError,
  setTeamSharedLoading,
  markTeamSharedDocumentAsRead,
} from '@/store/slices/sharedDocumentsSlice';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/core/constants';

interface TeamSharedDocumentsViewProps {
  companyId: string;
  token: string;
  onDocumentClick?: (document: Document) => void;
  filters?: Omit<SharedDocumentsFilterParams, 'page' | 'size'>;
}

export function TeamSharedDocumentsView({
  companyId,
  token,
  onDocumentClick,
  filters,
}: TeamSharedDocumentsViewProps) {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Mutations pour la mise à jour optimiste
  const { markAsSeen, markDocumentAsRead } = useDocuments({});

  const teamSharedQueryKey = useMemo(
    () => [...QUERY_KEYS.documentsTeamShared, companyId, page, rowsPerPage, filters],
    [companyId, page, rowsPerPage, filters],
  );

  const {
    data,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: teamSharedQueryKey,
    queryFn: () => getDocumentsReceivedByTeams({ companyId, token }, { page, size: rowsPerPage, ...filters }),
    enabled: Boolean(companyId && token),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });

  const documents: TeamSharedDocument[] = useMemo(() => (data as any)?.documents || [], [data]);
  const totalDocuments: number = useMemo(
    () => (data as any)?.total ?? (data as any)?.totalDocuments ?? documents.length,
    [data, documents.length],
  );

  const sharedMeta = useMemo(() => {
    const total = (data as any)?.total ?? totalDocuments;
    const size = (data as any)?.size ?? rowsPerPage;
    const currentPage = (data as any)?.page ?? page;
    const totalPages = (data as any)?.totalPages ?? 1;

    return {
      total,
      page: currentPage,
      limit: size,
      totalPages,
      hasNext: currentPage + 1 < totalPages,
      hasPrevious: currentPage > 0,
    };
  }, [data, page, rowsPerPage, totalDocuments]);

  useEffect(() => {
    dispatch(setTeamSharedLoading(loading));
  }, [dispatch, loading]);

  useEffect(() => {
    dispatch(setTeamSharedError(error ? (error as any).message ?? String(error) : null));
  }, [dispatch, error]);

  useEffect(() => {
    if (!data) return;

    dispatch(
      setTeamSharedDocuments({
        documents,
        meta: sharedMeta,
        unreadCountTeamsDocument: (data as any)?.unreadCountTeamsDocument ?? 0,
      }),
    );
  }, [dispatch, data, documents, sharedMeta]);

  const updateDocumentOptimistic = (docId: string, updates: Partial<TeamSharedDocument>) => {
    queryClient.setQueryData(teamSharedQueryKey, (old: any) => {
      const prevDocs: TeamSharedDocument[] = old?.documents || [];
      return {
        ...(old || {}),
        documents: prevDocs.map((d) => (d.id === docId ? { ...d, ...updates } : d)),
      };
    });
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
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction de gestion du clic avec mise à jour optimiste
  const handleDocumentClickWithOptimisticUpdate = async (doc: TeamSharedDocument) => {
    // Appeler le callback original
    if (onDocumentClick) {
      onDocumentClick(doc);
    }

    if (!doc.isRead) {
      dispatch(
        markTeamSharedDocumentAsRead({
          id: doc.id,
          sharedViaTeamId: (doc as any)?.sharedViaTeam?.id,
          sharedAt: (doc as any)?.sharedAt,
        }),
      );
    }

    // Mise à jour optimiste immédiate
    const updates: Partial<TeamSharedDocument> = {};
    
    if (doc.isNew) {
      updates.isNew = false;
      // Mise à jour immédiate de l'interface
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
      updates.isRead = true;
      // Mise à jour immédiate de l'interface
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

  /**
   * Détermine si un document doit être affiché comme "nouveau"
   * Utilise les propriétés isNew et isRead retournées par l'API
   */
  const isNewDocument = (doc: Document): boolean => {
    return doc.isNew === true || doc.isRead === false;
  };

  const handlePageChange = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedDocuments = documents;

  // Définition des colonnes pour DataTable
  const columns: Column<TeamSharedDocument>[] = useMemo(() => [
    {
      id: 'document',
      label: 'Document',
      render: (doc) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ position: 'relative' }}>
            {isNewDocument(doc) && (
              <Box
                sx={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: '#10B981',
                  zIndex: 1,
                  border: '2px solid white',
                }}
              />
            )}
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
          </Box>
          <Box>
            <Typography 
              variant="body2" 
              fontWeight={isNewDocument(doc) ? 700 : 600}
              color={isNewDocument(doc) ? 'primary.main' : 'text.primary'}
              sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {doc.fileName}
            </Typography>
            {doc.summary && (
              <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                {doc.summary}
              </Typography>
            )}
          </Box>
        </Box>
      ),
    },
    {
      id: 'team',
      label: 'Équipe',
      render: (doc) => (
        <Chip
          icon={<Groups sx={{ fontSize: 14 }} />}
          label={doc.sharedViaTeam?.name || 'Équipe'}
          size="small"
          sx={{ bgcolor: alpha('#10B981', 0.1), color: '#10B981' }}
        />
      ),
    },
    {
      id: 'category',
      label: 'Catégorie',
      render: (doc) => (
        <Chip
          label={doc.category || '-'}
          size="small"
          sx={{ bgcolor: alpha('#8B3A2F', 0.1), color: '#8B3A2F' }}
        />
      ),
    },
    {
      id: 'size',
      label: 'Taille',
      render: (doc) => (
        <Typography variant="body2" color="text.secondary">
          {formatFileSize(doc.fileSize)}
        </Typography>
      ),
    },
    {
      id: 'sharedAt',
      label: 'Partagé le',
      render: (doc) => (
        <Typography variant="body2" color="text.secondary">
          {formatDate(doc.sharedAt || doc.createdAt)}
        </Typography>
      ),
    },
    {
      id: 'sharedBy',
      label: 'Par',
      render: (doc) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 24, height: 24, fontSize: 12, bgcolor: '#8B3A2F' }}>
            {doc.sharedBy?.nom?.charAt(0).toUpperCase() || doc.createdBy?.nom?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
          <Typography variant="body2" color="text.secondary">
            {doc.sharedBy?.nom || doc.createdBy?.nom || 'Inconnu'}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      align: 'center',
      render: (doc) => (
        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
          <Tooltip title="Consulter">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleDocumentClickWithOptimisticUpdate(doc);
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
      ),
    },
  ], []);

  // Vue de chargement
  if (loading) {
    return (
      <Box>
        <Paper
          sx={{
            p: 3,
            mb: 3,
            background: `linear-gradient(135deg, ${alpha('#8B3A2F', 0.08)} 0%, ${alpha('#B45309', 0.08)} 100%)`,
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
    const errorMessage = error instanceof Error ? error.message : 'Erreur lors du chargement des documents';
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {errorMessage}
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
          background: `linear-gradient(135deg, ${alpha('#8B3A2F', 0.08)} 0%, ${alpha('#B45309', 0.08)} 100%)`,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: '#8B3A2F', width: 56, height: 56 }}>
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
      <Box>
        <DataTable
          columns={columns}
          data={paginatedDocuments}
          keyExtractor={(doc, index) => {
            const teamId = (doc as any)?.sharedViaTeam?.id;
            const sharedAt = (doc as any)?.sharedAt;
            const fallback = (doc as any)?.createdAt ?? (doc as any)?.updatedAt ?? '';
            return `${doc.id}-${teamId ?? 'no-team'}-${sharedAt ?? fallback}-${index}`;
          }}
          onRowClick={handleDocumentClickWithOptimisticUpdate}
          emptyMessage="Aucun document partagé"
          emptyDescription="Aucun document n'a été partagé avec vos équipes pour le moment."
          stickyHeader
          sx={{ mb: 0 }}
          rowSx={(doc) => ({
            bgcolor: isNewDocument(doc)
              ? 'rgba(51, 133, 240, 0.08)'
              : 'transparent',
            borderLeft: isNewDocument(doc)
              ? '4px solid #3385F0'
              : 'none',
            cursor: 'pointer',
            '&:hover': {
              bgcolor: isNewDocument(doc)
                ? 'rgba(51, 133, 240, 0.12)'
                : 'rgba(0, 0, 0, 0.04)',
            },
          })}
        />
        {documents.length > 0 && (
          <Paper sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
            <TablePagination
              component="div"
              count={totalDocuments}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Lignes par page"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
            />
          </Paper>
        )}
      </Box>
    </Box>
  );
}
