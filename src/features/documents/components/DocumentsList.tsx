/**
 * @fileoverview Documents List Component
 * Displays a list of documents with actions
 */

'use client';

import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Stack,
  Chip,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  Download,
  Delete,
  Star,
  StarBorder,
  MoreVert,
  Business,
  CalendarToday,
  Person,
  Folder,
} from '@mui/icons-material';
import { useDocuments } from '../hooks/useDocuments';
import { formatFileSize, getFileIcon } from '../types';

// ============================================
// COMPONENT
// ============================================

export function DocumentsList() {
  const {
    documents,
    isLoading,
    error,
    downloadDocument,
    deleteDocument,
    toggleFavorite,
  } = useDocuments();

  // Loading state
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert severity="error">
        Erreur lors du chargement des documents: {error.message}
      </Alert>
    );
  }

  // Empty state
  if (!documents || documents.length === 0) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Aucun document
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Commencez par télécharger votre premier document
        </Typography>
      </Box>
    );
  }

  console.log("documents get", documents)
  // Render documents
  return (
    <Box>
      <Stack spacing={2}>
        {documents.map((doc) => (
          <Card 
            key={doc.id} 
            variant="outlined"
            sx={{
              transition: 'all 0.2s',
              '&:hover': {
                boxShadow: 2,
                borderColor: 'primary.main',
              }
            }}
          >
            <CardContent>
              <Stack spacing={2}>
                {/* Header Row */}
                <Stack direction="row" spacing={2} alignItems="flex-start">
                  {/* Icon */}
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'primary.light',
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="h4">{getFileIcon(doc.fileType)}</Typography>
                  </Box>

                  {/* Info */}
                  <Box flex={1}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {doc.fileName}
                      </Typography>
                      {doc.momentFort && (
                        <Chip 
                          label="Moment Fort" 
                          size="small" 
                          color="warning"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      )}
                    </Stack>

                    {/* Metadata Row */}
                    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Folder sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {formatFileSize(doc.fileSize)}
                        </Typography>
                      </Stack>

                      <Typography variant="caption" color="text.secondary">•</Typography>

                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <CalendarToday sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                        </Typography>
                      </Stack>

                      <Typography variant="caption" color="text.secondary">•</Typography>

                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Person sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {doc.createdBy?.nom || 'Inconnu'}
                        </Typography>
                      </Stack>

                      {doc.company && (
                        <>
                          <Typography variant="caption" color="text.secondary">•</Typography>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Business sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              {doc.company.name}
                            </Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>

                    {/* Tags & Category */}
                    <Stack direction="row" spacing={0.5} mt={1} flexWrap="wrap">
                      <Chip 
                        label={doc.category} 
                        size="small" 
                        color="primary"
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                      <Chip 
                        label={doc.type} 
                        size="small" 
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                      {doc.sourceType && (
                        <Chip 
                          label={doc.sourceType} 
                          size="small" 
                          variant="outlined"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      )}
                      {doc.tags && doc.tags.map((tag) => (
                        <Chip 
                          key={tag} 
                          label={tag} 
                          size="small"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      ))}
                    </Stack>

                    {/* Deadline Warning */}
                    {doc.deadLine && !doc.deadLineValid && (
                      <Alert severity="warning" sx={{ mt: 1, py: 0 }}>
                        <Typography variant="caption">
                          Échéance dépassée : {new Date(doc.deadLine).toLocaleDateString('fr-FR')}
                        </Typography>
                      </Alert>
                    )}
                  </Box>

                  {/* Actions */}
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title={doc.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}>
                      <IconButton
                        size="small"
                        onClick={() => toggleFavorite(doc.id)}
                        color={doc.isFavorite ? 'warning' : 'default'}
                      >
                        {doc.isFavorite ? <Star /> : <StarBorder />}
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Télécharger">
                      <IconButton
                        size="small"
                        onClick={() => downloadDocument(doc.id, doc.fileName)}
                      >
                        <Download />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Supprimer">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          if (confirm(`Supprimer "${doc.fileName}" ?`)) {
                            deleteDocument(doc.id);
                          }
                        }}
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Plus d'options">
                      <IconButton size="small">
                        <MoreVert />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>

                {/* Role & Permissions */}
                {doc.minRole && (
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1,
                      pt: 1,
                      borderTop: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Rôle minimum requis:
                    </Typography>
                    <Chip 
                      label={`${doc.minRole.name} (Niveau ${doc.minRole.niveau})`}
                      size="small"
                      color="secondary"
                      sx={{ height: 20, fontSize: '0.7rem' }}
                    />
                  </Box>
                )}
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
