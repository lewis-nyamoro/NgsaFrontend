'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  TextField,
  Switch,
  FormControlLabel,
  Alert,
  Paper,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  alpha,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import {
  Close,
  Link as LinkIcon,
  ContentCopy,
  Delete,
  Schedule,
  Lock,
  Visibility,
  CheckCircle,
  Add,
  QrCode,
} from '@mui/icons-material';

interface ShareLink {
  id: string;
  url: string;
  expiresAt?: string;
  maxDownloads?: number;
  currentDownloads: number;
  requirePassword: boolean;
  password?: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
}

interface DocumentShareLinkModalProps {
  open: boolean;
  onClose: () => void;
  documentId: string;
  documentName: string;
  existingLinks?: ShareLink[];
  onCreateLink: (config: {
    expiresAt?: string;
    maxDownloads?: number;
    requirePassword: boolean;
    password?: string;
  }) => void;
  onDeleteLink: (linkId: string) => void;
}

export function DocumentShareLinkModal({
  open,
  onClose,
  documentId,
  documentName,
  existingLinks = [],
  onCreateLink,
  onDeleteLink,
}: DocumentShareLinkModalProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [expirationEnabled, setExpirationEnabled] = useState(false);
  const [expirationDate, setExpirationDate] = useState('');
  const [downloadLimitEnabled, setDownloadLimitEnabled] = useState(false);
  const [maxDownloads, setMaxDownloads] = useState(10);
  const [passwordEnabled, setPasswordEnabled] = useState(false);
  const [password, setPassword] = useState('');
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const handleCreateLink = () => {
    const config = {
      expiresAt: expirationEnabled ? expirationDate : undefined,
      maxDownloads: downloadLimitEnabled ? maxDownloads : undefined,
      requirePassword: passwordEnabled,
      password: passwordEnabled ? password : undefined,
    };

    onCreateLink(config);
    
    // Reset form
    setShowCreateForm(false);
    setExpirationEnabled(false);
    setExpirationDate('');
    setDownloadLimitEnabled(false);
    setMaxDownloads(10);
    setPasswordEnabled(false);
    setPassword('');
  };

  const handleCopyLink = (link: ShareLink) => {
    navigator.clipboard.writeText(link.url);
    setCopiedLinkId(link.id);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    return now.toISOString().slice(0, 16);
  };

  const isExpired = (expiresAt?: string) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const isDownloadLimitReached = (link: ShareLink) => {
    return link.maxDownloads ? link.currentDownloads >= link.maxDownloads : false;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <LinkIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={600}>
                Liens de partage
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {documentName}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Bouton créer un nouveau lien */}
          {!showCreateForm && (
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={() => setShowCreateForm(true)}
              fullWidth
            >
              Créer un nouveau lien de partage
            </Button>
          )}

          {/* Formulaire de création */}
          {showCreateForm && (
            <Paper sx={{ p: 3, bgcolor: alpha('#3385F0', 0.02), border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>
                Configuration du lien
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {/* Expiration */}
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={expirationEnabled}
                        onChange={(e) => setExpirationEnabled(e.target.checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          Définir une date d'expiration
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Le lien sera automatiquement désactivé après cette date
                        </Typography>
                      </Box>
                    }
                  />
                  {expirationEnabled && (
                    <TextField
                      type="datetime-local"
                      value={expirationDate}
                      onChange={(e) => setExpirationDate(e.target.value)}
                      fullWidth
                      size="small"
                      sx={{ mt: 1 }}
                      inputProps={{ min: getMinDateTime() }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Schedule />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                </Box>

                <Divider />

                {/* Limite de téléchargements */}
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={downloadLimitEnabled}
                        onChange={(e) => setDownloadLimitEnabled(e.target.checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          Limiter le nombre de téléchargements
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Le lien sera désactivé après ce nombre d'accès
                        </Typography>
                      </Box>
                    }
                  />
                  {downloadLimitEnabled && (
                    <TextField
                      type="number"
                      value={maxDownloads}
                      onChange={(e) => setMaxDownloads(parseInt(e.target.value) || 1)}
                      fullWidth
                      size="small"
                      sx={{ mt: 1 }}
                      inputProps={{ min: 1, max: 1000 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Visibility />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                </Box>

                <Divider />

                {/* Protection par mot de passe */}
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={passwordEnabled}
                        onChange={(e) => setPasswordEnabled(e.target.checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          Protéger par mot de passe
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Les utilisateurs devront saisir un mot de passe
                        </Typography>
                      </Box>
                    }
                  />
                  {passwordEnabled && (
                    <TextField
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Définir un mot de passe"
                      fullWidth
                      size="small"
                      sx={{ mt: 1 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
                <Button onClick={() => setShowCreateForm(false)} fullWidth>
                  Annuler
                </Button>
                <Button
                  variant="contained"
                  onClick={handleCreateLink}
                  disabled={passwordEnabled && !password}
                  fullWidth
                >
                  Créer le lien
                </Button>
              </Box>
            </Paper>
          )}

          {/* Liste des liens existants */}
          {existingLinks.length > 0 && (
            <Box>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>
                Liens actifs ({existingLinks.filter(l => l.isActive).length})
              </Typography>

              <List sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {existingLinks.map((link) => {
                  const expired = isExpired(link.expiresAt);
                  const limitReached = isDownloadLimitReached(link);
                  const inactive = !link.isActive || expired || limitReached;

                  return (
                    <ListItem
                      key={link.id}
                      sx={{
                        border: '1px solid',
                        borderColor: inactive ? 'error.light' : 'divider',
                        borderRadius: 1,
                        bgcolor: inactive ? alpha('#D02241', 0.02) : 'background.paper',
                        flexDirection: 'column',
                        alignItems: 'stretch',
                        p: 2,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: 'monospace',
                                fontSize: '0.75rem',
                                color: inactive ? 'text.disabled' : 'text.primary',
                                wordBreak: 'break-all',
                              }}
                            >
                              {link.url}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {inactive && (
                              <Chip
                                label={expired ? 'Expiré' : limitReached ? 'Limite atteinte' : 'Inactif'}
                                size="small"
                                color="error"
                              />
                            )}
                            {link.requirePassword && (
                              <Chip icon={<Lock />} label="Protégé" size="small" />
                            )}
                            {link.expiresAt && !expired && (
                              <Chip
                                icon={<Schedule />}
                                label={`Expire le ${formatDate(link.expiresAt)}`}
                                size="small"
                              />
                            )}
                            {link.maxDownloads && (
                              <Chip
                                label={`${link.currentDownloads}/${link.maxDownloads} accès`}
                                size="small"
                              />
                            )}
                          </Box>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title={copiedLinkId === link.id ? 'Copié !' : 'Copier le lien'}>
                            <IconButton
                              size="small"
                              onClick={() => handleCopyLink(link)}
                              disabled={inactive}
                            >
                              {copiedLinkId === link.id ? (
                                <CheckCircle sx={{ color: '#099F69' }} />
                              ) : (
                                <ContentCopy />
                              )}
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="QR Code">
                            <IconButton size="small" disabled={inactive}>
                              <QrCode />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              onClick={() => onDeleteLink(link.id)}
                              color="error"
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>

                      <Typography variant="caption" color="text.secondary">
                        Créé le {formatDate(link.createdAt)} par {link.createdBy}
                      </Typography>
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          )}

          {existingLinks.length === 0 && !showCreateForm && (
            <Alert severity="info">
              Aucun lien de partage créé pour ce document. Créez-en un pour partager facilement ce fichier.
            </Alert>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
}
