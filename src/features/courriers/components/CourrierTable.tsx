"use client";

import {
  Box,
  Typography,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Paper,
  useMediaQuery,
  useTheme,
  Card,
  CardContent,
  Stack,
  Divider,
  alpha,
} from "@mui/material";
import {
  Star,
  StarBorder,
  AttachFile,
  Reply,
  Forward,
  MoreVert,
  Inbox,
  Send,
  MailOutline,
} from "@mui/icons-material";
import { TableSkeleton } from '@/components/common/loaders/TableSkeleton';
import {
  Courrier,
  statusConfig,
  priorityConfig,
  CourriersPaginationMeta,
} from "@/features/courriers/types";

interface CourrierTableProps {
  courriers: Courrier[];
  isLoading?: boolean;
  meta?: CourriersPaginationMeta;
  // Actions
  onView: (courrier: Courrier) => void;
  onReply: (courrier: Courrier) => void;
  onForward: (courrier: Courrier) => void;
  onToggleStar: (courrier: Courrier) => void;
  onMenuOpen: (
    event: React.MouseEvent<HTMLElement>,
    courrier: Courrier
  ) => void;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
}

const getStatutChip = (status: Courrier["status"]) => {
  const { label, color, bg } = statusConfig[status];
  return (
    <Chip
      label={label}
      size="small"
      sx={{
        bgcolor: bg,
        color,
        fontWeight: 500,
        fontSize: "0.7rem",
        height: 22,
      }}
    />
  );
};

const getPriorityChip = (priority: Courrier["pertinance"]) => {
  const config = priorityConfig[priority];
  if (!config) {
    // Fallback pour les valeurs non trouvées
    return (
      <Chip
        label={priority}
        size="small"
        sx={{
          bgcolor: "#F4F7F9",
          color: "#77878F",
          fontWeight: 500,
          fontSize: "0.7rem",
          height: 22,
        }}
      />
    );
  }
  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        bgcolor: config.bg,
        color: config.color,
        fontWeight: 500,
        fontSize: "0.7rem",
        height: 22,
      }}
    />
  );
};

export function CourrierTable({
  courriers,
  isLoading = false,
  meta,
  onView,
  onReply,
  onForward,
  onToggleStar,
  onMenuOpen,
  onPageChange,
  onRowsPerPageChange,
}: CourrierTableProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));
  // État de chargement
  if (isLoading) {
    return <TableSkeleton rows={5} columns={8} />;
  }

  // État vide
  if (courriers.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          px: 2,
        }}
      >
        <MailOutline sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Aucun courrier trouvé
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Les courriers apparaîtront ici une fois créés
        </Typography>
      </Box>
    );
  }

  // Vue mobile - Cards
  if (isMobile) {
    return (
      <Box>
        <Stack spacing={2}>
          {courriers.map((courrier) => (
            <Card
              key={courrier.id}
              onClick={() => onView(courrier)}
              sx={{
                cursor: 'pointer',
                bgcolor: !courrier.isRead 
                  ? `${alpha(theme.palette.primary.main, 0.08)}` 
                  : 'transparent',
                borderLeft: !courrier.isRead ? `4px solid ${theme.palette.primary.main}` : 'none',
                '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.04) },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {!courrier.isRead && (
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: theme.palette.success.main,
                        }}
                      />
                    )}
                    <IconButton
                      size="small"
                      onClick={(e) => { e.stopPropagation(); onToggleStar(courrier); }}
                      sx={{ color: courrier.starred ? 'warning.main' : 'grey.400' }}
                    >
                      {courrier.starred ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
                    </IconButton>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {getPriorityChip(courrier.pertinance)}
                    {getStatutChip(courrier.status)}
                  </Box>
                </Box>
                
                <Typography
                  variant="subtitle2"
                  fontWeight={!courrier.isRead ? 700 : 500}
                  color={!courrier.isRead ? 'primary.main' : 'text.primary'}
                  gutterBottom
                >
                  {courrier.objet || 'Sans objet'}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  De: {courrier.sender}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  À: {courrier.receiver ? `${courrier.receiver.email}` : 'Non spécifié'}
                </Typography>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    {courrier.dateCreation}
                  </Typography>
                  <Box onClick={(e) => e.stopPropagation()}>
                    <IconButton size="small" onClick={() => onReply(courrier)}>
                      <Reply fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => onForward(courrier)}>
                      <Forward fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={(e) => onMenuOpen(e, courrier)}>
                      <MoreVert fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
        
        {/* Pagination pour mobile */}
        {meta && (
          <TablePagination
            component="div"
            count={meta.totalElements}
            page={meta.page}
            rowsPerPage={meta.size}
            onPageChange={(_, newPage) => onPageChange?.(newPage)}
            onRowsPerPageChange={(e) => onRowsPerPageChange?.(parseInt(e.target.value, 10))}
            rowsPerPageOptions={[10, 20, 50]}
            labelRowsPerPage="Par page:"
            labelDisplayedRows={({ from, to, count }) => 
              `${from}-${to} sur ${count}`
            }
            sx={{ mt: 2 }}
          />
        )}
      </Box>
    );
  }

  // Vue desktop/tablette - Table
  return (
    <Box>
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table size={isTablet ? 'small' : 'medium'} sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={{ width: 50 }}></TableCell>
              <TableCell>Objet</TableCell>
              {!isTablet && <TableCell>Expéditeur</TableCell>}
              {!isTablet && <TableCell>Destinataire</TableCell>}
              <TableCell>Priorité</TableCell>
              <TableCell>Statut</TableCell>
              {!isTablet && <TableCell>Date</TableCell>}
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {courriers.map((courrier) => (
              <TableRow
                key={courrier.id}
                hover
                onClick={() => onView(courrier)}
                sx={{
                  cursor: "pointer",
                  bgcolor: !courrier.isRead 
                    ? alpha(theme.palette.primary.main, 0.08) 
                    : (courrier.status === "basse" ? alpha(theme.palette.primary.main, 0.04) : "transparent"),
                  borderLeft: !courrier.isRead ? `4px solid ${theme.palette.primary.main}` : "none",
                  "&:hover": { bgcolor: alpha(theme.palette.action.hover, 0.04) },
                }}
              >
              <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {/* Indicateur de lecture */}
                  {courrier.isRead == false && (
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: theme.palette.success.main,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <IconButton
                    size="small"
                    onClick={() => onToggleStar(courrier)}
                    sx={{ 
                      color: courrier.starred ? "warning.main" : "grey.400",
                      // Plus visible si non lu
                      opacity: courrier.isRead ? 0.6 : 1,
                      // Taille augmentée pour les non lus
                      transform: courrier.isRead ? "scale(1)" : "scale(1.1)",
                    }}
                  >
                    {courrier.starred ? (
                      <Star fontSize="small" />
                    ) : (
                      <StarBorder fontSize="small" />
                    )}
                  </IconButton>
                </Box>
              </TableCell>

              <TableCell>
                <Box>
                  <Typography
                    variant="body2"
                    fontWeight={!courrier.isRead ? 700 : 500}
                    color={!courrier.isRead ? "primary.main" : "text.primary"}
                    noWrap
                    sx={{ 
                      maxWidth: isTablet ? 150 : 250,
                      textShadow: !courrier.isRead ? `0 0 1px ${alpha(theme.palette.primary.main, 0.3)}` : "none",
                    }}
                  >
                    {courrier.objet ? courrier.objet : "Sans objet"}
                  </Typography>
                  {courrier.priorite === "urgente" && (
                    <Chip
                      label="Urgent"
                      size="small"
                      color="error"
                      sx={{ 
                        height: 18, 
                        fontSize: "0.6rem", 
                        mt: 0.5,
                        // Plus visible si non lu
                        fontWeight: !courrier.isRead ? 600 : 500,
                      }}
                    />
                  )}
                </Box>
              </TableCell>
                {!isTablet && (
                  <TableCell>
                    <Typography 
                      variant="body2" 
                      fontWeight={!courrier.isRead ? 600 : 400}
                      color={!courrier.isRead ? "text.primary" : "text.secondary"}
                    >
                      {courrier.sender}
                    </Typography>
                  </TableCell>
                )}
                {!isTablet && (
                  <TableCell>
                    <Typography 
                      variant="body2" 
                      fontWeight={!courrier.isRead ? 600 : 400}
                      color={!courrier.isRead ? "text.primary" : "text.secondary"}
                      noWrap
                      sx={{ maxWidth: 200 }}
                    >
                      {courrier.receiver ? `${courrier.receiver.email}` : "Non spécifié"}
                    </Typography>
                  </TableCell>
                )}
                <TableCell>{getPriorityChip(courrier.pertinance)}</TableCell>
                <TableCell>{getStatutChip(courrier.status)}</TableCell>
                {!isTablet && (
                  <TableCell>
                    <Typography 
                      variant="body2" 
                      fontWeight={!courrier.isRead ? 600 : 400}
                      color={!courrier.isRead ? "text.primary" : "text.secondary"}
                    >
                      {courrier.dateCreation}
                    </Typography>
                  </TableCell>
                )}
                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                    {!isTablet && courrier.isRead && (
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: '0.6rem',
                          color: '#099F69',
                          mr: 1,
                          fontWeight: 500,
                        }}
                      >
                        LU
                      </Typography>
                    )}
                    <IconButton 
                      size="small" 
                      onClick={() => onReply(courrier)}
                      sx={{
                        opacity: courrier.isRead ? 0.6 : 1,
                        transform: courrier.isRead ? "scale(1)" : "scale(1.1)",
                      }}
                    >
                      <Reply fontSize="small" />
                    </IconButton>
                    {!isTablet && (
                      <IconButton 
                        size="small" 
                        onClick={() => onForward(courrier)}
                        sx={{
                          opacity: courrier.isRead ? 0.6 : 1,
                          transform: courrier.isRead ? "scale(1)" : "scale(1.1)",
                        }}
                      >
                        <Forward fontSize="small" />
                      </IconButton>
                    )}
                    <IconButton
                      size="small"
                      onClick={(e) => onMenuOpen(e, courrier)}
                      sx={{
                        opacity: courrier.isRead ? 0.6 : 1,
                        transform: courrier.isRead ? "scale(1)" : "scale(1.1)",
                      }}
                    >
                      <MoreVert fontSize="small" />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      {/* Pagination */}
      {meta && (
        <TablePagination
          component="div"
          count={meta.totalElements}
          page={meta.page}
          rowsPerPage={meta.size}
          onPageChange={(_, newPage) => onPageChange?.(newPage)}
          onRowsPerPageChange={(e) => onRowsPerPageChange?.(parseInt(e.target.value, 10))}
          rowsPerPageOptions={[10, 20, 50, 100]}
          labelRowsPerPage="Lignes par page:"
          labelDisplayedRows={({ from, to, count }) => 
            `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
          }
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        />
      )}
    </Box>
  );
}
