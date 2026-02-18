/**
 * @fileoverview Users Management Page
 * Interface for managing system users
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  Chip,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  useTheme,
  alpha,
  InputAdornment,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Add, Search, VerifiedUser, Lock, LockOpen, Refresh } from '@mui/icons-material';
import { AdminDataTable, Column } from '@/components/common/admin/AdminDataTable';
import { AdminFormModal } from '@/components/common/admin/AdminFormModal';
import { userService } from '@/features/administration/services/userService';
import { departmentService } from '@/features/administration/services/departmentService';
import { roleService } from '@/features/administration/services/roleService';
import type { AdminUser, CreateUserDTO, UpdateUserDTO, Department, Role } from '@/features/administration/types';
import { extractErrorMessage } from '@/lib/errorUtils';

export default function UsersPage() {
  const theme = useTheme();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<AdminUser[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info',
  });

  // Form state
  const [formData, setFormData] = useState<CreateUserDTO>({
    login: '',
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    roleId: '',
    departmentId: '',
  });

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [usersData, departmentsData, rolesData] = await Promise.all([
        userService.getAll(),
        departmentService.getAll(),
        roleService.getAll(),
      ]);
      setUsers(usersData);
      setFilteredUsers(usersData);
      setDepartments(departmentsData);
      setRoles(rolesData);
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, 'Erreur lors du chargement des données'),
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Search filter
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.login.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.fullName.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  // Handle create
  const handleCreate = () => {
    setSelectedUser(null);
    setFormData({
      login: '',
      email: '',
      firstName: '',
      lastName: '',
      phone: '',
      password: '',
      roleId: '',
      departmentId: '',
    });
    setFormOpen(true);
  };

  // Handle edit
  const handleEdit = (user: AdminUser) => {
    setSelectedUser(user);
    setFormData({
      login: user.login,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      password: '', // Don't show password
      roleId: user.roleId,
      departmentId: user.departmentId || '',
    });
    setFormOpen(true);
  };

  // Handle delete
  const handleDelete = (user: AdminUser) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  // Toggle active status
  const handleToggleActive = async (user: AdminUser) => {
    try {
      if (user.isActive) {
        await userService.deactivate(user.id);
        setSnackbar({
          open: true,
          message: 'Utilisateur désactivé',
          severity: 'success',
        });
      } else {
        await userService.activate(user.id);
        setSnackbar({
          open: true,
          message: 'Utilisateur activé',
          severity: 'success',
        });
      }
      loadData();
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, 'Erreur lors de la modification'),
        severity: 'error',
      });
    }
  };

  // Reset password
  const handleResetPassword = async (user: AdminUser) => {
    try {
      await userService.resetPassword(user.id);
      setSnackbar({
        open: true,
        message: 'Mot de passe réinitialisé avec succès',
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, 'Erreur lors de la réinitialisation'),
        severity: 'error',
      });
    }
  };

  // Submit form
  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      if (selectedUser) {
        // Update
        const updateData: UpdateUserDTO = {
          login: formData.login,
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          roleId: formData.roleId,
          departmentId: formData.departmentId,
        };
        await userService.update(selectedUser.id, updateData);
        setSnackbar({
          open: true,
          message: 'Utilisateur modifié avec succès',
          severity: 'success',
        });
      } else {
        // Create
        await userService.create(formData);
        setSnackbar({
          open: true,
          message: 'Utilisateur créé avec succès',
          severity: 'success',
        });
      }

      setFormOpen(false);
      loadData();
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, "Erreur lors de l'enregistrement"),
        severity: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!selectedUser) return;

    try {
      setIsSubmitting(true);
      await userService.delete(selectedUser.id);
      setSnackbar({
        open: true,
        message: 'Utilisateur supprimé avec succès',
        severity: 'success',
      });
      setDeleteDialogOpen(false);
      loadData();
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, 'Erreur lors de la suppression'),
        severity: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<AdminUser>[] = [
    {
      id: 'fullName',
      label: 'Utilisateur',
      minWidth: 200,
      format: (value, row) => (
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.login}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'email',
      label: 'Email',
      minWidth: 200,
      hideOnMobile: true,
    },
    {
      id: 'role',
      label: 'Rôle',
      minWidth: 120,
      format: (value) => (
        <Chip label={value} size="small" color="primary" variant="outlined" />
      ),
    },
    {
      id: 'departmentName',
      label: 'Département',
      minWidth: 150,
      hideOnMobile: true,
      format: (value) => (
        <Typography variant="body2">
          {value || '—'}
        </Typography>
      ),
    },
    {
      id: 'isActive',
      label: 'Statut',
      minWidth: 100,
      align: 'center',
      format: (value, row) => (
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', justifyContent: 'center' }}>
          <Chip
            label={value ? 'Actif' : 'Inactif'}
            size="small"
            color={value ? 'success' : 'default'}
          />
          <Tooltip title={value ? 'Désactiver' : 'Activer'}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleActive(row);
              }}
            >
              {value ? <Lock fontSize="small" /> : <LockOpen fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Réinitialiser le mot de passe">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleResetPassword(row);
              }}
            >
              <Refresh fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  const activeUsers = users.filter((u) => u.isActive).length;
  const inactiveUsers = users.filter((u) => !u.isActive).length;

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: 'auto' }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h5" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <VerifiedUser sx={{ fontSize: 32, color: 'primary.main' }} />
              Gestion des Utilisateurs
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Gérez les comptes utilisateurs du système
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleCreate}
          >
            Nouvel utilisateur
          </Button>
        </Box>

        {/* Search */}
        <TextField
          placeholder="Rechercher un utilisateur..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 500 }}
        />

        {/* Stats */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box
            sx={{
              px: 3,
              py: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              border: 1,
              borderColor: alpha(theme.palette.primary.main, 0.2),
            }}
          >
            <Typography variant="h4" fontWeight={700} color="primary.main">
              {users.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total utilisateurs
            </Typography>
          </Box>
          <Box
            sx={{
              px: 3,
              py: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.success.main, 0.1),
              border: 1,
              borderColor: alpha(theme.palette.success.main, 0.2),
            }}
          >
            <Typography variant="h4" fontWeight={700} color="success.main">
              {activeUsers}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Actifs
            </Typography>
          </Box>
          <Box
            sx={{
              px: 3,
              py: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.grey[500], 0.1),
              border: 1,
              borderColor: alpha(theme.palette.grey[500], 0.2),
            }}
          >
            <Typography variant="h4" fontWeight={700} color="text.secondary">
              {inactiveUsers}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Inactifs
            </Typography>
          </Box>
        </Box>

        {/* Table */}
        <AdminDataTable
          columns={columns}
          data={filteredUsers}
          onEdit={handleEdit}
          onDelete={handleDelete}
          getRowId={(row) => row.id}
          loading={loading}
          emptyMessage="Aucun utilisateur trouvé"
        />
      </Stack>

      {/* Form Modal */}
      <AdminFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        title={selectedUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        isSubmitting={isSubmitting}
        maxWidth="md"
      >
        <Stack spacing={3}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="Prénom"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
              fullWidth
            />
            <TextField
              label="Nom"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
              fullWidth
            />
          </Box>
          <TextField
            label="Login"
            value={formData.login}
            onChange={(e) => setFormData({ ...formData, login: e.target.value })}
            required
            fullWidth
            helperText="Identifiant unique de connexion"
          />
          <TextField
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            fullWidth
          />
          <TextField
            label="Téléphone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            fullWidth
          />
          {!selectedUser && (
            <TextField
              label="Mot de passe"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              fullWidth
              helperText="Minimum 8 caractères"
            />
          )}
          <TextField
            label="Rôle"
            select
            value={formData.roleId}
            onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
            required
            fullWidth
          >
            {roles.map((role) => (
              <MenuItem key={role.id} value={role.id}>
                {role.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Département"
            select
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            fullWidth
          >
            <MenuItem value="">Aucun</MenuItem>
            {departments.map((dept) => (
              <MenuItem key={dept.id} value={dept.id}>
                {dept.name}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </AdminFormModal>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer l'utilisateur{' '}
            <strong>{selectedUser?.fullName}</strong> ?
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            Cette action est irréversible. Toutes les données associées à cet utilisateur seront perdues.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Suppression...' : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
