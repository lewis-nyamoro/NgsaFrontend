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
  Tabs,
  Tab,
  TextField,
  Autocomplete,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Alert,
  CircularProgress,
  alpha,
  Badge,
  Tooltip,
  Divider,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  InputAdornment,
} from '@mui/material';
import {
  Close,
  Share,
  Person,
  Groups,
  Business,
  Delete,
  CheckCircle,
  Search,
  Send,
  Info,
  People,
  Link as LinkIcon,
  ContentCopy,
  Schedule,
  Public,
} from '@mui/icons-material';
import { Team, User, Document } from '@/types/document';
import {
  shareDocumentWithTeams,
  shareDocumentWithUser,
  shareDocumentWithDepartment,
  unshareDocumentWithTeam,
  getAvailableTeams,
  getAvailableUsers,
} from '@/services/documentShareService';
import { useAppSelector } from '@/store/hooks';

interface EnhancedDocumentShareModalProps {
  open: boolean;
  onClose: () => void;
  document: Document;
  companyId: string;
  token: string;
  onShareSuccess?: () => void;
  onCreateShareLink?: (documentId: string, expiresAt?: string | null) => Promise<any>;
}

export type SharePermission = 'VIEW' | 'EDIT' | 'ADMIN';

interface ShareTarget {
  id: string;
  name: string;
  type: 'user' | 'team' | 'department';
  avatar?: string;
  memberCount?: number;
  email?: string;
  permission?: SharePermission;
}

const permissionLabels: Record<SharePermission, string> = {
  VIEW: 'Lecture seule',
  EDIT: 'Modification',
  ADMIN: 'Administrateur',
};

const permissionColors: Record<SharePermission, 'default' | 'primary' | 'warning' | 'error'> = {
  VIEW: 'default',
  EDIT: 'primary',
  ADMIN: 'error',
};

export function EnhancedDocumentShareModal({
  open,
  onClose,
  document,
  companyId,
  token,
  onShareSuccess,
  onCreateShareLink,
}: EnhancedDocumentShareModalProps) {
  const [activeTab, setActiveTab] = useState(0); // 0: Équipes, 1: Utilisateurs, 2: Lien public
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Données
  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sharedWith, setSharedWith] = useState<ShareTarget[]>([]);

  // Sélections
  const [selectedTeams, setSelectedTeams] = useState<Team[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPermission, setSelectedPermission] = useState<SharePermission>('VIEW');

  // États pour le partage par lien
  const [shareLink, setShareLink] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [hasExpiration, setHasExpiration] = useState(false);
  const [expirationDays, setExpirationDays] = useState(7);

  // États pour la recherche asynchrone
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [searchingTeams, setSearchingTeams] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [filteredTeams, setFilteredTeams] = useState<Team[]>([]);

  // current user connected
  const currentUser = useAppSelector((state) => state.auth.user)

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [teamsResponse, usersData] = await Promise.all([
        getAvailableTeams({ companyId, token }),
        getAvailableUsers({ companyId, token }),
      ]);
      console.log("usser data ", usersData)
      setTeams(teamsResponse.content);
      setUsers(usersData.filter((user) => user?.nom != currentUser?.nom && user?.email != currentUser?.email));
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  console.log('available users ', users)

  // Fonction de recherche asynchrone pour les utilisateurs
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setFilteredUsers(users);
      return;
    }

    setSearchingUsers(true);
    try {
      // Filtrer localement avec une petite simulation de recherche
      const filtered = users.filter(user =>
        user.nom.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredUsers(filtered);
    } catch (error) {
      console.error('Erreur recherche utilisateurs:', error);
      setFilteredUsers(users);
    } finally {
      setSearchingUsers(false);
    }
  };

  // Fonction de recherche asynchrone pour les équipes
  const searchTeams = async (query: string) => {
    if (!query.trim()) {
      setFilteredTeams(teams);
      return;
    }

    setSearchingTeams(true);
    try {
      // Filtrer localement avec une petite simulation de recherche
      const filtered = teams.filter(team =>
        team.name.toLowerCase().includes(query.toLowerCase()) ||
        team.companyName?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredTeams(filtered);
    } catch (error) {
      console.error('Erreur recherche équipes:', error);
      setFilteredTeams(teams);
    } finally {
      setSearchingTeams(false);
    }
  };

  // Effet pour initialiser les listes filtrées
  useEffect(() => {
    setFilteredUsers(users);
    setFilteredTeams(teams);
  }, [users, teams]);

  const handleShareWithTeams = async () => {
    if (selectedTeams.length === 0) return;

    setSharing(true);
    setError(null);
    setSuccess(null);

    try {
      const teamsIds = selectedTeams.map(team => team.id);
      const result = await shareDocumentWithTeams(
        document.id, 
        teamsIds, 
        { companyId, token }, 
        selectedPermission
      );
      
      if (result.success) {
        setSuccess(`Document partagé avec ${result.totalShared} équipe${result.totalShared > 1 ? 's' : ''}`);
        const newShares = selectedTeams.map(team => ({
          id: team.id,
          name: team.name,
          type: 'team' as const,
          memberCount: team.memberCount,
          permission: selectedPermission,
        }));
        setSharedWith([...sharedWith, ...newShares]);
        setSelectedTeams([]);
        setSelectedPermission('VIEW');
        onShareSuccess?.();
      }
    } catch (err: any) {
      // Vérifier si c'est une erreur 403
      if (err?.response?.status === 403 || err?.status === 403) {
        setError('Vous n\'avez pas les droits pour partager ce fichier');
      } else {
        setError('Erreur lors du partage avec les équipes');
      }
      console.error(err);
    } finally {
      setSharing(false);
    }
  };

  const handleShareWithUsers = async () => {
    if (selectedUsers.length === 0) return;

    setSharing(true);
    setError(null);
    setSuccess(null);
    console.log("selected user ", selectedUsers)

    try {
      const results = await Promise.all(
        selectedUsers.map(user => 
          shareDocumentWithUser(document.id, user.id.toString(), { companyId, token })
        )
      );

      console.log("share documents  results ",results );
      
      const successCount = results.filter(r => r.success).length;
      if (successCount > 0) {
        setSuccess(`Document partagé avec ${successCount} utilisateur${successCount > 1 ? 's' : ''}`);
        const newShares = selectedUsers.map(user => ({
          id: user.id.toString(),
          name: user.nom,
          type: 'user' as const,
          email: user.email,
          permission: selectedPermission,
        }));
        setSharedWith([...sharedWith, ...newShares]);
        setSelectedUsers([]);
        setSelectedPermission('VIEW');
        onShareSuccess?.();
      }
    } catch (err: any) {
      console.log("erreur get ", err)
      
      // Vérifier si c'est une erreur 403
      if (err?.response?.status === 403 || err?.status === 403) {
        setError('Vous n\'avez pas les droits pour partager ce fichier');
      } else {
        setError('Erreur lors du partage avec les utilisateurs');
      }
      console.error(err);
    } finally {
      setSharing(false);
    }
  };

  const handleUnshare = async (target: ShareTarget) => {
    setSharing(true);
    setError(null);

    try {
      if (target.type === 'team') {
        await unshareDocumentWithTeam(document.id, target.id, { companyId, token });
      }
      // Ajouter les autres types si nécessaire

      setSharedWith(sharedWith.filter(s => s.id !== target.id));
      setSuccess(`Partage retiré avec succès`);
      onShareSuccess?.();
    } catch (err: any) {
      // Vérifier si c'est une erreur 403
      if (err?.response?.status === 403 || err?.status === 403) {
        setError('Vous n\'avez pas les droits pour modifier les partages de ce fichier');
      } else {
        setError('Erreur lors de la suppression du partage');
      }
      console.error(err);
    } finally {
      setSharing(false);
    }
  };

  const handleGenerateLink = async () => {
    if (!onCreateShareLink) {
      setError('Fonction de création de lien non disponible');
      return;
    }

    setIsGeneratingLink(true);
    setError(null);

    try {
      const expiresAt = hasExpiration
        ? new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000).toISOString()
        : null;

      const result = await onCreateShareLink(document.id, expiresAt);
      
      if (result?.shareLink) {
        setShareLink(result.shareLink);
        setSuccess('Lien de partage créé avec succès');
      }
    } catch (err: any) {
      // Vérifier si c'est une erreur 403
      if (err?.response?.status === 403 || err?.status === 403) {
        setError('Vous n\'avez pas les droits pour partager ce fichier');
      } else {
        setError('Erreur lors de la création du lien');
      }
      console.error(err);
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Les fonctions de filtrage sont maintenant gérées par searchUsers et searchTeams

  const getAvatarColor = (type: string) => {
    switch (type) {
      case 'team':
        return '#8B3A2F';
      case 'user':
        return '#8B3A2F';
      case 'department':
        return '#B45309';
      default:
        return '#6C7A86';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'team':
        return <Groups />;
      case 'user':
        return <Person />;
      case 'department':
        return <Business />;
      default:
        return <Share />;
    }
  };

  const renderShareForm = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
    

        {/* Formulaire de partage - Équipes */}
        {activeTab === 0 && (
          <Box>
            <Autocomplete
              multiple
              options={filteredTeams}
              getOptionLabel={(option) => option.name}
              value={selectedTeams}
              onChange={(_, newValue) => {
  // Dédupliquer les équipes par ID pour éviter les clés dupliquées
  const uniqueTeams = newValue.filter((team, index, arr) => 
    arr.findIndex(t => t.id === team.id) === index
  );
  setSelectedTeams(uniqueTeams);
}}
              onInputChange={(_, value) => {
                setSearchQuery(value);
                searchTeams(value);
              }}
              disabled={sharing}
              loading={searchingTeams}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Sélectionner des équipes"
                  placeholder="Choisir des équipes..."
                  disabled={sharing}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {searchingTeams ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={`${option.id}-${index}`}
                    label={option.name}
                    size="small"
                    avatar={<Avatar sx={{ bgcolor: '#8B3A2F' }}><Groups sx={{ fontSize: 14 }} /></Avatar>}
                    disabled={sharing}
                  />
                ))
              }
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li key={key} {...otherProps}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Avatar sx={{ bgcolor: alpha('#8B3A2F', 0.1), color: '#8B3A2F' }}>
                        <Groups />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {option.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.memberCount} membre{option.memberCount > 1 ? 's' : ''}
                        </Typography>
                      </Box>
                    </Box>
                  </li>
                );
              }}
              noOptionsText="Aucune équipe trouvée"
            />
            
            <FormControl fullWidth sx={{ mt: 2 }} disabled={sharing}>
              <InputLabel>Permission</InputLabel>
              <Select
                value={selectedPermission}
                onChange={(e) => setSelectedPermission(e.target.value as SharePermission)}
                label="Permission"
                disabled={sharing}
              >
                <MenuItem value="VIEW">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Lecture" size="small" color="default" />
                    <Typography variant="body2">Peut uniquement consulter</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="EDIT">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Modification" size="small" color="primary" />
                    <Typography variant="body2">Peut modifier le document</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="ADMIN">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Admin" size="small" color="error" />
                    <Typography variant="body2">Contrôle total</Typography>
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="contained"
              onClick={handleShareWithTeams}
              disabled={selectedTeams.length === 0 || sharing}
              startIcon={sharing ? <CircularProgress size={18} color="inherit" /> : <Send />}
              fullWidth
              size="large"
              sx={{ 
                mt: 3,
                py: 1.5,
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: 2,
                transition: 'all 0.2s ease',
                '&:not(:disabled):hover': {
                  transform: 'translateY(-1px)',
                  boxShadow: 3,
                }
              }}
            >
              {sharing ? 'Partage en cours...' : selectedTeams.length === 0 ? 'Sélectionnez des équipes' : `Partager avec ${selectedTeams.length} équipe${selectedTeams.length > 1 ? 's' : ''}`}
            </Button>

            {/* Indicateur de sélection */}
            {selectedTeams.length > 0 && !sharing && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, textAlign: 'center', display: 'block' }}>
                {selectedTeams.length} équipe{selectedTeams.length > 1 ? 's' : ''} sélectionnée{selectedTeams.length > 1 ? 's' : ''} • {selectedTeams.reduce((acc, t) => acc + (t.memberCount || 0), 0)} membres au total
              </Typography>
            )}
          </Box>
        )}

        {/* Formulaire de partage - Utilisateurs */}
        {activeTab === 1 && (
          <Box>
            <Autocomplete
              multiple
              options={filteredUsers}
              getOptionLabel={(option) => `${option.nom} (${option.email})`}
              value={selectedUsers}
              onChange={(_, newValue) => {
  // Dédupliquer les utilisateurs par ID pour éviter les clés dupliquées
  const uniqueUsers = newValue.filter((user, index, arr) => 
    arr.findIndex(u => u.id === user.id) === index
  );
  setSelectedUsers(uniqueUsers);
}}
              onInputChange={(_, value) => {
                setSearchQuery(value);
                searchUsers(value);
              }}
              disabled={sharing}
              loading={searchingUsers}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Sélectionner des utilisateurs"
                  placeholder="Choisir des utilisateurs..."
                  disabled={sharing}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {searchingUsers ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={`${option.id}-${index}`}
                    label={option.nom}
                    size="small"
                    avatar={<Avatar sx={{ bgcolor: '#8B3A2F' }}>{option.nom.charAt(0).toUpperCase()}</Avatar>}
                    disabled={sharing}
                  />
                ))
              }
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li key={key} {...otherProps}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Avatar sx={{ bgcolor: alpha('#8B3A2F', 0.1), color: '#8B3A2F' }}>
                        {option.nom.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {option.nom}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.email}
                        </Typography>
                      </Box>
                    </Box>
                  </li>
                );
              }}
              noOptionsText="Aucun utilisateur trouvé"
            />
            
            <FormControl fullWidth sx={{ mt: 2 }} disabled={sharing}>
              <InputLabel>Permission</InputLabel>
              <Select
                value={selectedPermission}
                onChange={(e) => setSelectedPermission(e.target.value as SharePermission)}
                label="Permission"
                disabled={sharing}
              >
                <MenuItem value="VIEW">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Lecture" size="small" color="default" />
                    <Typography variant="body2">Peut uniquement consulter</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="EDIT">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Modification" size="small" color="primary" />
                    <Typography variant="body2">Peut modifier le document</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="ADMIN">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Admin" size="small" color="error" />
                    <Typography variant="body2">Contrôle total</Typography>
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="contained"
              onClick={handleShareWithUsers}
              disabled={selectedUsers.length === 0 || sharing}
              startIcon={sharing ? <CircularProgress size={18} color="inherit" /> : <Send />}
              fullWidth
              size="large"
              sx={{ 
                mt: 3,
                py: 1.5,
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: 2,
                transition: 'all 0.2s ease',
                '&:not(:disabled):hover': {
                  transform: 'translateY(-1px)',
                  boxShadow: 3,
                }
              }}
            >
              {sharing ? 'Partage en cours...' : selectedUsers.length === 0 ? 'Sélectionnez des utilisateurs' : `Partager avec ${selectedUsers.length} utilisateur${selectedUsers.length > 1 ? 's' : ''}`}
            </Button>

            {/* Indicateur de sélection */}
            {selectedUsers.length > 0 && !sharing && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, textAlign: 'center', display: 'block' }}>
                {selectedUsers.length} utilisateur{selectedUsers.length > 1 ? 's' : ''} sélectionné{selectedUsers.length > 1 ? 's' : ''}
              </Typography>
            )}
          </Box>
        )}

        {/* Formulaire de partage - Lien public */}
        {activeTab === 2 && (
          <Box>
            {!shareLink ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Public sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Créer un lien de partage public
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Générez un lien que vous pouvez partager avec n'importe qui
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, justifyContent: 'center' }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={hasExpiration}
                        onChange={(e) => setHasExpiration(e.target.checked)}
                      />
                    }
                    label="Lien temporaire"
                  />
                  {hasExpiration && (
                    <TextField
                      type="number"
                      value={expirationDays}
                      onChange={(e) => setExpirationDays(Number(e.target.value))}
                      size="small"
                      sx={{ width: 100 }}
                      InputProps={{
                        endAdornment: <Typography variant="caption">jours</Typography>,
                      }}
                    />
                  )}
                </Box>

                <Button
                  variant="contained"
                  onClick={handleGenerateLink}
                  disabled={isGeneratingLink}
                  startIcon={isGeneratingLink ? <CircularProgress size={20} color="inherit" /> : <LinkIcon />}
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                  }}
                >
                  {isGeneratingLink ? 'Génération...' : 'Générer le lien'}
                </Button>
              </Box>
            ) : (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  Lien de partage créé avec succès !
                </Alert>
                <TextField
                  fullWidth
                  value={shareLink}
                  InputProps={{
                    readOnly: true,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={handleCopyLink} edge="end">
                          {copied ? <CheckCircle color="success" /> : <ContentCopy />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ mb: 2 }}
                />
                {hasExpiration && (
                  <Alert severity="info" icon={<Schedule />}>
                    Ce lien expirera dans {expirationDays} jour{expirationDays > 1 ? 's' : ''}
                  </Alert>
                )}
              </Box>
            )}
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          overflow: 'hidden',
        }
      }}
    >
      <DialogTitle
        sx={{
          bgcolor: 'white',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 2.5,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 1.5,
                bgcolor: alpha('#8B3A2F', 0.08),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Share sx={{ color: '#8B3A2F', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={600} color="text.primary">
                Partager le document
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ 
                  maxWidth: 400,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {document.fileName}
              </Typography>
            </Box>
          </Box>
          <IconButton 
            onClick={onClose} 
            size="small"
            sx={{ 
              color: 'text.secondary',
              '&:hover': {
                bgcolor: alpha('#000', 0.04),
              }
            }}
          >
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent 
        dividers
        sx={{
          bgcolor: '#F8F9FA',
          py: 3,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Informations du document */}
          <Paper 
            elevation={0}
            sx={{ 
              p: 2.5,
              bgcolor: 'white',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: alpha('#8B3A2F', 0.08),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Info sx={{ color: '#8B3A2F', fontSize: 20 }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
                  Informations du document
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Type</Typography>
                    <Typography variant="body2" fontWeight={500}>{document.type}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Catégorie</Typography>
                    <Typography variant="body2" fontWeight={500}>{document.category}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Taille</Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {(document.fileSize / 1024 / 1024).toFixed(2)} MB
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Pertinence</Typography>
                    <Chip
                      label={document.pertinence}
                      size="small"
                      color={document.pertinence === 'HIGH' || document.pertinence === 'CRITICAL' ? 'error' : 'success'}
                      sx={{ mt: 0.5, fontWeight: 600 }}
                    />
                  </Box>
                </Box>
              </Box>
            </Box>
          </Paper>

          {/* Messages de feedback */}
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" onClose={() => setSuccess(null)} icon={<CheckCircle />}>
              {success}
            </Alert>
          )}

          {/* Tabs de sélection */}
          <Box>
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => setActiveTab(newValue)}
              variant="fullWidth"
              sx={{ 
                bgcolor: 'white',
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                '& .MuiTab-root': {
                  py: 1.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  minHeight: 48,
                },
                '& .MuiTabs-indicator': {
                  height: 3,
                  borderRadius: '3px 3px 0 0',
                }
              }}
            >
              <Tab
                icon={<Groups />}
                label="Équipes"
                iconPosition="start"
                sx={{ gap: 1 }}
              />
              <Tab
                icon={<Person />}
                label="Utilisateurs"
                iconPosition="start"
                sx={{ gap: 1 }}
              />
              <Tab
                icon={<LinkIcon />}
                label="Lien public"
                iconPosition="start"
                sx={{ gap: 1 }}
              />
            </Tabs>

            <Box sx={{ mt: 3 }}>
              {renderShareForm()}
            </Box>
          </Box>

          {/* Liste des partages actuels */}
          {sharedWith.length > 0 && (
            <Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
                Partagé avec ({sharedWith.length})
              </Typography>
              <List>
                {sharedWith.map((target) => (
                  <ListItem
                    key={target.id}
                    sx={{
                      bgcolor: 'white',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        badgeContent={target.memberCount}
                        color="primary"
                        invisible={target.type !== 'team'}
                      >
                        <Avatar sx={{ bgcolor: alpha(getAvatarColor(target.type), 0.1), color: getAvatarColor(target.type) }}>
                          {getIcon(target.type)}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="body2" fontWeight={600}>
                          {target.name}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
                          <Chip
                            label={target.type === 'team' ? 'Équipe' : target.type === 'user' ? 'Utilisateur' : 'Département'}
                            size="small"
                            sx={{
                              bgcolor: alpha(getAvatarColor(target.type), 0.1),
                              color: getAvatarColor(target.type),
                            }}
                          />
                          {target.permission && (
                            <Chip
                              label={permissionLabels[target.permission]}
                              size="small"
                              color={permissionColors[target.permission]}
                            />
                          )}
                          {target.email && (
                            <Typography variant="caption" color="text.secondary">
                              {target.email}
                            </Typography>
                          )}
                          {target.memberCount && (
                            <Typography variant="caption" color="text.secondary">
                              {target.memberCount} membre{target.memberCount > 1 ? 's' : ''}
                            </Typography>
                          )}
                        </Box>
                      }
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                    <ListItemSecondaryAction>
                      <Tooltip title="Retirer le partage">
                        <IconButton
                          edge="end"
                          onClick={() => handleUnshare(target)}
                          disabled={sharing}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions 
        sx={{ 
          px: 3, 
          py: 2,
          bgcolor: 'white',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Button 
          onClick={onClose}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
