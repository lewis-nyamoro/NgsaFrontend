/**
 * @fileoverview Document Share Modal Component
 * Modal for sharing documents with public link generation and user sharing
 */

'use client';

import { useState, useEffect } from 'react';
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
  Alert,
  Chip,
  CircularProgress,
  Snackbar,
  alpha,
  Fade,
  InputAdornment,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  Autocomplete,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Select,
  MenuItem,
  FormControl,
  Divider,
} from '@mui/material';
import { 
  Close, 
  Link as LinkIcon, 
  ContentCopy, 
  Check,
  InsertDriveFile,
  Schedule,
  Public,
  PersonAdd,
  Delete,
  Send,
  People,
} from '@mui/icons-material';
import { Document, ShareLinkResponse } from '../types';

// ============================================
// TYPES
// ============================================

export type SharePermission = 'VIEW' | 'EDIT' | 'ADMIN';

export interface ShareUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  permission: SharePermission;
}

export interface ShareWithUsersRequest {
  documentId: string;
  userIds: number[];
  permissionLevel: SharePermission;
  message?: string;
}

export interface ShareFormData {
  email: string;
  permission: SharePermission;
}

export interface DocumentShareModalProps {
  open: boolean;
  onClose: () => void;
  document: Document | null;
  onCreateShareLink: (documentId: string, expiresAt?: string | null) => Promise<ShareLinkResponse>;
  onShareWithUsers?: (data: ShareWithUsersRequest) => Promise<void>;
  onDeletePermission?: (permissionId: string) => Promise<void>;
  availableUsers?: Array<{ id: string; email: string; name: string; avatar?: string }>;
  isLoading?: boolean;
  isLoadingUsers?: boolean;
}

// Permission labels
const permissionLabels: Record<SharePermission, string> = {
  VIEW: 'Lecture seule',
  EDIT: 'Modification',
  ADMIN: 'Administrateur',
};

const permissionColors: Record<SharePermission, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  VIEW: 'info',
  EDIT: 'warning',
  ADMIN: 'error',
};

// ============================================
// COMPONENT
// ============================================

export function DocumentShareModal({
  open,
  onClose,
  document: doc,
  onCreateShareLink,
  onShareWithUsers,
  onDeletePermission,
  availableUsers = [],
  isLoading = false,
  isLoadingUsers = false,
}: DocumentShareModalProps) {
  // Tab state
  const [activeTab, setActiveTab] = useState(0);

  // Public link states
  const [shareLink, setShareLink] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [hasExpiration, setHasExpiration] = useState(false);
  const [expirationDays, setExpirationDays] = useState(7);
  const [isGenerating, setIsGenerating] = useState(false);
  const [linkGenerated, setLinkGenerated] = useState(false);

  // User sharing states
  const [selectedUsers, setSelectedUsers] = useState<ShareUser[]>([]);
  const [searchValue, setSearchValue] = useState<{ id: string; email: string; name: string; avatar?: string } | null>(null);
  const [defaultPermission, setDefaultPermission] = useState<SharePermission>('VIEW');
  const [isSharing, setIsSharing] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setActiveTab(0);
      setShareLink('');
      setCopied(false);
      setError(null);
      setSuccess(null);
      setHasExpiration(false);
      setExpirationDays(7);
      setLinkGenerated(false);
      setSelectedUsers([]);
      setSearchValue(null);
      setDefaultPermission('VIEW');
    }
  }, [open]);

  // ============================================
  // PUBLIC LINK HANDLERS
  // ============================================

  const handleGenerateLink = async () => {
    if (!doc) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      let expiresAt: string | null = null;
      if (hasExpiration) {
        const date = new Date();
        date.setDate(date.getDate() + expirationDays);
        expiresAt = date.toISOString();
      }
      
      const response = await onCreateShareLink(doc.id, expiresAt);
      setShareLink(response.publicUrl);
      setLinkGenerated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la génération du lien');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareLink) return;
    
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Impossible de copier le lien');
    }
  };

  // ============================================
  // USER SHARING HANDLERS
  // ============================================

  const handleAddUser = () => {
    if (!searchValue) return;
    
    // Check if user already added
    if (selectedUsers.some(u => u.id === searchValue.id)) {
      setError('Cet utilisateur a déjà été ajouté');
      return;
    }

    setSelectedUsers(prev => [...prev, {
      ...searchValue,
      permission: defaultPermission,
    }]);
    setSearchValue(null);
  };

  const handleRemoveUser = (userId: string) => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  };

  const handleChangeUserPermission = (userId: string, permission: SharePermission) => {
    setSelectedUsers(prev => prev.map(u => 
      u.id === userId ? { ...u, permission } : u
    ));
  };

  const handleShareWithUsers = async () => {
    if (!doc || selectedUsers.length === 0 || !onShareWithUsers) return;

    setIsSharing(true);
    setError(null);

    try {
      // Use the first selected user's permission as the permission level for all
      const permissionLevel = selectedUsers[0]?.permission || 'VIEW';
      await onShareWithUsers({
        documentId: doc.id,
        userIds: selectedUsers.map(u => parseInt(u.id, 10)),
        permissionLevel,
        message: `Document partagé: ${doc.fileName}`,
      });
      setSuccess(`Document partagé avec ${selectedUsers.length} utilisateur${selectedUsers.length > 1 ? 's' : ''}`);
      setSelectedUsers([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du partage');
    } finally {
      setIsSharing(false);
    }
  };

  const handleDeletePermission = async (permissionId: string) => {
    if (!onDeletePermission) return;

    try {
      await onDeletePermission(permissionId);
      setSuccess('Accès révoqué avec succès');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la révocation');
    }
  };

  const handleClose = () => {
    onClose();
  };

  if (!doc) return null;

  // Filter out already selected users and document owner from available users
  const ownerId = (doc.createdBy as any)?.idUser?.toString();
  const filteredAvailableUsers = availableUsers.filter(
    u => !selectedUsers.some(su => su.id === u.id) && u.id !== ownerId
  );

  return (
    <>
      <Dialog 
        open={open} 
        onClose={handleClose} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
            minHeight: 500,
          }
        }}
      >
        {/* Header */}
        <DialogTitle 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            bgcolor: alpha('#3385F0', 0.05),
            borderBottom: '1px solid',
            borderColor: 'divider',
            py: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: alpha('#3385F0', 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {activeTab === 0 ? (
                <Public sx={{ color: '#3385F0' }} />
              ) : (
                <People sx={{ color: '#3385F0' }} />
              )}
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                Partager le document
              </Typography>
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ 
                  display: 'block',
                  maxWidth: 280,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {doc.fileName}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </DialogTitle>

        {/* Tabs */}
        <Tabs 
          value={activeTab} 
          onChange={(_, v) => setActiveTab(v)}
          sx={{ 
            borderBottom: 1, 
            borderColor: 'divider',
            px: 2,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              minHeight: 48,
            },
          }}
        >
          <Tab 
            icon={<LinkIcon sx={{ fontSize: 18 }} />} 
            iconPosition="start" 
            label="Lien public" 
          />
          <Tab 
            icon={<PersonAdd sx={{ fontSize: 18 }} />} 
            iconPosition="start" 
            label="Utilisateurs" 
          />
          <Tab 
            icon={<People sx={{ fontSize: 18 }} />} 
            iconPosition="start" 
            label="Accès" 
          />
        </Tabs>

        <DialogContent sx={{ p: 3 }}>
          {/* Error/Success Alerts */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
              {success}
            </Alert>
          )}

          {/* Tab 0: Public Link */}
          {activeTab === 0 && (
            <Fade in={activeTab === 0}>
              <Box>
                {/* Expiration Option */}
                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={hasExpiration}
                        onChange={(e) => setHasExpiration(e.target.checked)}
                        color="primary"
                      />
                    }
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Schedule fontSize="small" color="action" />
                        <Typography variant="body2">
                          Définir une date d&apos;expiration
                        </Typography>
                      </Box>
                    }
                  />
                  
                  <Fade in={hasExpiration}>
                    <Box sx={{ mt: 2, pl: 4 }}>
                      <TextField
                        type="number"
                        size="small"
                        value={expirationDays}
                        onChange={(e) => setExpirationDays(Math.max(1, parseInt(e.target.value) || 1))}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">jours</InputAdornment>,
                        }}
                        sx={{ width: 150 }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Le lien expirera dans {expirationDays} jour{expirationDays > 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  </Fade>
                </Box>

                {/* Generate Link Section */}
                {!linkGenerated ? (
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={handleGenerateLink}
                    disabled={isGenerating || isLoading}
                    startIcon={isGenerating ? <CircularProgress size={20} color="inherit" /> : <LinkIcon />}
                    sx={{
                      py: 1.5,
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '1rem',
                    }}
                  >
                    {isGenerating ? 'Génération en cours...' : 'Générer un lien de partage'}
                  </Button>
                ) : (
                  <Fade in={linkGenerated}>
                    <Box>
                      <Alert 
                        severity="success" 
                        sx={{ mb: 2, borderRadius: 2 }}
                        icon={<Check />}
                      >
                        Lien de partage généré avec succès !
                      </Alert>

                      <Box
                        sx={{
                          display: 'flex',
                          gap: 1,
                          p: 1.5,
                          bgcolor: alpha('#099F69', 0.05),
                          border: '1px solid',
                          borderColor: alpha('#099F69', 0.2),
                          borderRadius: 2,
                        }}
                      >
                        <TextField
                          fullWidth
                          size="small"
                          value={shareLink}
                          InputProps={{
                            readOnly: true,
                            sx: {
                              bgcolor: 'white',
                              borderRadius: 1.5,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'transparent',
                              },
                            },
                          }}
                        />
                        <Button
                          variant={copied ? 'contained' : 'outlined'}
                          color={copied ? 'success' : 'primary'}
                          onClick={handleCopyLink}
                          startIcon={copied ? <Check /> : <ContentCopy />}
                          sx={{
                            minWidth: 120,
                            borderRadius: 1.5,
                            textTransform: 'none',
                            fontWeight: 600,
                          }}
                        >
                          {copied ? 'Copié !' : 'Copier'}
                        </Button>
                      </Box>

                      {hasExpiration && (
                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                          <Chip
                            icon={<Schedule />}
                            label={`Expire dans ${expirationDays} jour${expirationDays > 1 ? 's' : ''}`}
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        </Box>
                      )}

                      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => setLinkGenerated(false)}
                          sx={{ textTransform: 'none' }}
                        >
                          Générer un nouveau lien
                        </Button>
                      </Box>
                    </Box>
                  </Fade>
                )}
              </Box>
            </Fade>
          )}

          {/* Tab 1: Share with Users */}
          {activeTab === 1 && (
            <Fade in={activeTab === 1}>
              <Box>
                {/* User Search */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Autocomplete
                    value={searchValue}
                    onChange={(_, newValue) => setSearchValue(newValue)}
                    options={filteredAvailableUsers}
                    getOptionLabel={(option) => option.name || option.email}
                    loading={isLoadingUsers}
                    sx={{ flex: 1 }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Rechercher un utilisateur..."
                        size="small"
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <>
                              <InputAdornment position="start">
                                <PersonAdd fontSize="small" color="action" />
                              </InputAdornment>
                              {params.InputProps.startAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                    renderOption={(props, option) => {
                      const { key, ...otherProps } = props;
                      return (
                        <Box component="li" key={key} {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>
                            {option.name?.charAt(0) || option.email.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {option.name || 'Sans nom'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {option.email}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    }}
                    noOptionsText="Aucun utilisateur trouvé"
                  />
                  <FormControl size="small" sx={{ minWidth: 130 }}>
                    <Select
                      value={defaultPermission}
                      onChange={(e) => setDefaultPermission(e.target.value as SharePermission)}
                    >
                      <MenuItem value="VIEW">Lecture</MenuItem>
                      <MenuItem value="EDIT">Modification</MenuItem>
                      <MenuItem value="ADMIN">Admin</MenuItem>
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    onClick={handleAddUser}
                    disabled={!searchValue}
                    sx={{ minWidth: 48, px: 1 }}
                  >
                    <PersonAdd />
                  </Button>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Selected Users List */}
                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                  Utilisateurs sélectionnés ({selectedUsers.length})
                </Typography>

                {selectedUsers.length === 0 ? (
                  <Box
                    sx={{
                      py: 4,
                      textAlign: 'center',
                      bgcolor: 'grey.50',
                      borderRadius: 2,
                      border: '2px dashed',
                      borderColor: 'grey.200',
                    }}
                  >
                    <People sx={{ fontSize: 48, color: 'grey.300', mb: 1 }} />
                    <Typography color="text.secondary" variant="body2">
                      Aucun utilisateur sélectionné
                    </Typography>
                    <Typography color="text.secondary" variant="caption">
                      Recherchez et ajoutez des utilisateurs ci-dessus
                    </Typography>
                  </Box>
                ) : (
                  <List sx={{ bgcolor: 'grey.50', borderRadius: 2, p: 1 }}>
                    {selectedUsers.map((user, index) => (
                      <ListItem
                        key={user.id}
                        sx={{
                          bgcolor: 'white',
                          borderRadius: 1.5,
                          mb: index < selectedUsers.length - 1 ? 1 : 0,
                          border: '1px solid',
                          borderColor: 'grey.100',
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: alpha('#3385F0', 0.1), color: '#3385F0' }}>
                            {user.name?.charAt(0) || user.email.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2" fontWeight={500}>
                              {user.name || 'Sans nom'}
                            </Typography>
                          }
                          secondary={user.email}
                        />
                        <ListItemSecondaryAction sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FormControl size="small" variant="standard">
                            <Select
                              value={user.permission}
                              onChange={(e) => handleChangeUserPermission(user.id, e.target.value as SharePermission)}
                              sx={{ fontSize: 12 }}
                            >
                              <MenuItem value="VIEW">
                                <Chip label="Lecture" size="small" color="info" variant="outlined" />
                              </MenuItem>
                              <MenuItem value="EDIT">
                                <Chip label="Modification" size="small" color="warning" variant="outlined" />
                              </MenuItem>
                              <MenuItem value="ADMIN">
                                <Chip label="Admin" size="small" color="error" variant="outlined" />
                              </MenuItem>
                            </Select>
                          </FormControl>
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveUser(user.id)}
                            sx={{ color: 'error.main' }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            </Fade>
          )}

          {/* Tab 2: Manage Permissions */}
          {activeTab === 2 && (
            <Fade in={activeTab === 2}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Gérer les accès existants au document
                </Typography>

                {doc.permissions && doc.permissions.length > 0 ? (
                  <List sx={{ bgcolor: 'background.paper', borderRadius: 1 }}>
                    {doc.permissions.map((permission) => (
                      <ListItem
                        key={permission.id}
                        sx={{
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': { borderBottom: 'none' },
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.light' }}>
                            {permission.userName?.charAt(0) || permission.userEmail.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2" fontWeight={500}>
                              {permission.userName || 'Utilisateur'}
                            </Typography>
                          }
                          secondary={
                            <Box component="span" sx={{ display: 'block' }}>
                              <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
                                {permission.userEmail}
                              </Typography>
                              <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
                                <Chip
                                  label={permissionLabels[permission.permissionLevel]}
                                  size="small"
                                  color={permissionColors[permission.permissionLevel]}
                                  variant="outlined"
                                />
                              </Box>
                            </Box>
                          }
                          secondaryTypographyProps={{ component: 'div' }}
                        />
                        <ListItemSecondaryAction>
                          <IconButton
                            size="small"
                            onClick={() => handleDeletePermission(permission.id)}
                            sx={{ color: 'error.main' }}
                            title="Révoquer l'accès"
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Aucun accès partagé pour ce document
                  </Alert>
                )}
              </Box>
            </Fade>
          )}
        </DialogContent>

        {/* Footer for User Sharing */}
        {activeTab === 1 && selectedUsers.length > 0 && (
          <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Button onClick={handleClose} color="inherit">
              Annuler
            </Button>
            <Button
              variant="contained"
              onClick={handleShareWithUsers}
              disabled={isSharing || !onShareWithUsers}
              startIcon={isSharing ? <CircularProgress size={18} color="inherit" /> : <Send />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {isSharing ? 'Partage en cours...' : `Partager avec ${selectedUsers.length} utilisateur${selectedUsers.length > 1 ? 's' : ''}`}
            </Button>
          </DialogActions>
        )}
      </Dialog>

      {/* Snackbar for copy confirmation */}
      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        message="Lien copié dans le presse-papiers"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}
