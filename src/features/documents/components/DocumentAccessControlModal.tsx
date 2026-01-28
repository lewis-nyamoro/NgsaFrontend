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
  MenuItem,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Checkbox,
  FormControlLabel,
  Divider,
  Alert,
  alpha,
  Autocomplete,
} from '@mui/material';
import {
  Close,
  Security,
  Person,
  Group,
  Visibility,
  Edit,
  Delete,
  Add,
  AdminPanelSettings,
} from '@mui/icons-material';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface Team {
  id: string;
  name: string;
  memberCount: number;
}

interface AccessRule {
  id: string;
  type: 'user' | 'team' | 'role';
  targetId: string;
  targetName: string;
  permission: 'read' | 'write' | 'admin';
  inherited?: boolean;
}

interface DocumentAccessControlModalProps {
  open: boolean;
  onClose: () => void;
  documentId: string;
  documentName: string;
  currentAccess?: AccessRule[];
  onSave: (rules: AccessRule[]) => void;
}

const permissionLevels = [
  { value: 'read', label: 'Lecture seule', icon: <Visibility />, color: '#3385F0' },
  { value: 'write', label: 'Lecture et modification', icon: <Edit />, color: '#099F69' },
  { value: 'admin', label: 'Administration complète', icon: <AdminPanelSettings />, color: '#D02241' },
];

const profileCategories = [
  { value: 'employee', label: 'Employé', minLevel: 1 },
  { value: 'manager', label: 'Manager', minLevel: 2 },
  { value: 'director', label: 'Directeur', minLevel: 3 },
  { value: 'executive', label: 'Cadre supérieur', minLevel: 4 },
  { value: 'admin', label: 'Administrateur', minLevel: 5 },
];

const mockUsers: User[] = [
  { id: '1', name: 'Jean Kouassi', email: 'jean.k@entreprise.com', role: 'Directeur Général' },
  { id: '2', name: 'Marie Diallo', email: 'marie.d@entreprise.com', role: 'Comptable' },
  { id: '3', name: 'Paul Mensah', email: 'paul.m@entreprise.com', role: 'Commercial' },
];

const mockTeams: Team[] = [
  { id: '1', name: 'Direction', memberCount: 3 },
  { id: '2', name: 'Finance', memberCount: 5 },
  { id: '3', name: 'Commercial', memberCount: 8 },
];

export function DocumentAccessControlModal({
  open,
  onClose,
  documentId,
  documentName,
  currentAccess = [],
  onSave,
}: DocumentAccessControlModalProps) {
  const [accessRules, setAccessRules] = useState<AccessRule[]>(currentAccess);
  const [minProfileCategory, setMinProfileCategory] = useState('employee');
  const [selectedRoadmaps, setSelectedRoadmaps] = useState<string[]>([]);
  const [hierarchicalAccess, setHierarchicalAccess] = useState(true);
  const [addMode, setAddMode] = useState<'user' | 'team' | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [selectedPermission, setSelectedPermission] = useState<'read' | 'write' | 'admin'>('read');

  const roadmaps = [
    { id: '1', name: 'Plan Standard' },
    { id: '2', name: 'Plan Premium' },
    { id: '3', name: 'Plan Gold' },
  ];

  const handleAddRule = () => {
    if (addMode === 'user' && selectedUser) {
      const newRule: AccessRule = {
        id: Date.now().toString(),
        type: 'user',
        targetId: selectedUser.id,
        targetName: selectedUser.name,
        permission: selectedPermission,
      };
      setAccessRules([...accessRules, newRule]);
      setSelectedUser(null);
      setAddMode(null);
    } else if (addMode === 'team' && selectedTeam) {
      const newRule: AccessRule = {
        id: Date.now().toString(),
        type: 'team',
        targetId: selectedTeam.id,
        targetName: selectedTeam.name,
        permission: selectedPermission,
      };
      setAccessRules([...accessRules, newRule]);
      setSelectedTeam(null);
      setAddMode(null);
    }
  };

  const handleRemoveRule = (ruleId: string) => {
    setAccessRules(accessRules.filter(r => r.id !== ruleId));
  };

  const handleSave = () => {
    onSave(accessRules);
    onClose();
  };

  const getPermissionColor = (permission: string) => {
    return permissionLevels.find(p => p.value === permission)?.color || '#77878F';
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <Security />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={600}>
                Contrôle d'accès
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
          {/* Catégorie minimale de profil */}
          <Box>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
              Catégorie minimale de profil
            </Typography>
            <TextField
              select
              fullWidth
              value={minProfileCategory}
              onChange={(e) => setMinProfileCategory(e.target.value)}
              helperText="Seuls les utilisateurs de cette catégorie ou supérieure pourront accéder au document"
            >
              {profileCategories.map((cat) => (
                <MenuItem key={cat.value} value={cat.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography>{cat.label}</Typography>
                    <Chip label={`Niveau ${cat.minLevel}`} size="small" />
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Plans de feuilles de route */}
          <Box>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
              Plans de feuilles de route associés
            </Typography>
            <Autocomplete
              multiple
              options={roadmaps}
              getOptionLabel={(option) => option.name}
              value={roadmaps.filter(r => selectedRoadmaps.includes(r.id))}
              onChange={(_, newValue) => setSelectedRoadmaps(newValue.map(v => v.id))}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Sélectionner les plans..."
                  helperText="Les utilisateurs doivent être habilités sur au moins un de ces plans"
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    label={option.name}
                    {...getTagProps({ index })}
                    size="small"
                  />
                ))
              }
            />
          </Box>

          {/* Accès hiérarchique */}
          <Box>
            <FormControlLabel
              control={
                <Checkbox
                  checked={hierarchicalAccess}
                  onChange={(e) => setHierarchicalAccess(e.target.checked)}
                />
              }
              label={
                <Box>
                  <Typography variant="body2" fontWeight={500}>
                    Accès hiérarchique automatique
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Les supérieurs hiérarchiques des personnes ayant accès peuvent également consulter le document
                  </Typography>
                </Box>
              }
            />
          </Box>

          <Divider />

          {/* Règles d'accès spécifiques */}
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                Accès spécifiques
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  startIcon={<Person />}
                  onClick={() => setAddMode('user')}
                  variant={addMode === 'user' ? 'contained' : 'outlined'}
                >
                  Utilisateur
                </Button>
                <Button
                  size="small"
                  startIcon={<Group />}
                  onClick={() => setAddMode('team')}
                  variant={addMode === 'team' ? 'contained' : 'outlined'}
                >
                  Équipe
                </Button>
              </Box>
            </Box>

            {/* Formulaire d'ajout */}
            {addMode && (
              <Box sx={{ p: 2, bgcolor: alpha('#3385F0', 0.05), borderRadius: 1, mb: 2 }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  {addMode === 'user' ? (
                    <Autocomplete
                      options={mockUsers}
                      getOptionLabel={(option) => `${option.name} (${option.role})`}
                      value={selectedUser}
                      onChange={(_, newValue) => setSelectedUser(newValue)}
                      renderInput={(params) => (
                        <TextField {...params} label="Sélectionner un utilisateur" size="small" />
                      )}
                      sx={{ flex: 1 }}
                    />
                  ) : (
                    <Autocomplete
                      options={mockTeams}
                      getOptionLabel={(option) => `${option.name} (${option.memberCount} membres)`}
                      value={selectedTeam}
                      onChange={(_, newValue) => setSelectedTeam(newValue)}
                      renderInput={(params) => (
                        <TextField {...params} label="Sélectionner une équipe" size="small" />
                      )}
                      sx={{ flex: 1 }}
                    />
                  )}
                  
                  <TextField
                    select
                    label="Permission"
                    value={selectedPermission}
                    onChange={(e) => setSelectedPermission(e.target.value as any)}
                    size="small"
                    sx={{ minWidth: 200 }}
                  >
                    {permissionLevels.map((level) => (
                      <MenuItem key={level.value} value={level.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {level.icon}
                          <Typography>{level.label}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </TextField>

                  <Button
                    variant="contained"
                    onClick={handleAddRule}
                    disabled={!selectedUser && !selectedTeam}
                    startIcon={<Add />}
                  >
                    Ajouter
                  </Button>
                </Box>
              </Box>
            )}

            {/* Liste des règles */}
            {accessRules.length === 0 ? (
              <Alert severity="info">
                Aucun accès spécifique défini. Le document sera accessible selon les règles générales ci-dessus.
              </Alert>
            ) : (
              <List>
                {accessRules.map((rule) => (
                  <ListItem
                    key={rule.id}
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: rule.type === 'user' ? '#3385F0' : '#099F69' }}>
                        {rule.type === 'user' ? <Person /> : <Group />}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={rule.targetName}
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Chip
                            label={permissionLevels.find(p => p.value === rule.permission)?.label}
                            size="small"
                            sx={{
                              bgcolor: alpha(getPermissionColor(rule.permission), 0.1),
                              color: getPermissionColor(rule.permission),
                            }}
                          />
                          {rule.inherited && (
                            <Chip label="Hérité" size="small" variant="outlined" />
                          )}
                        </Box>
                      }
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() => handleRemoveRule(rule.id)}
                        disabled={rule.inherited}
                      >
                        <Delete />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" onClick={handleSave}>
          Enregistrer les modifications
        </Button>
      </DialogActions>
    </Dialog>
  );
}
