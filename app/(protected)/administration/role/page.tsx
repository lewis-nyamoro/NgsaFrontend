/**
 * @fileoverview Roles Management Page
 * Interface for managing user roles and permissions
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
  FormGroup,
  FormControlLabel,
  Checkbox,
  useTheme,
  alpha,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { Add, Search, Key, ExpandMore } from '@mui/icons-material';
import { AdminDataTable, Column } from '@/components/common/admin/AdminDataTable';
import { AdminFormModal } from '@/components/common/admin/AdminFormModal';
import { roleService } from '@/features/administration/services/roleService';
import type { Role, Permission, CreateRoleDTO, UpdateRoleDTO } from '@/features/administration/types';
import { extractErrorMessage } from '@/lib/errorUtils';

export default function RolesPage() {
  const theme = useTheme();
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info',
  });

  // Form state
  const [formData, setFormData] = useState<CreateRoleDTO>({
    name: '',
    code: '',
    description: '',
    permissionIds: [],
  });

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [rolesData, permissionsData] = await Promise.all([
        roleService.getAll(),
        roleService.getPermissions(),
      ]);
      setRoles(rolesData);
      setFilteredRoles(rolesData);
      setPermissions(permissionsData);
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
      setFilteredRoles(roles);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = roles.filter(
      (role) =>
        role.name.toLowerCase().includes(query) ||
        role.code.toLowerCase().includes(query) ||
        role.description?.toLowerCase().includes(query)
    );
    setFilteredRoles(filtered);
  }, [searchQuery, roles]);

  // Handle create
  const handleCreate = () => {
    setSelectedRole(null);
    setFormData({
      name: '',
      code: '',
      description: '',
      permissionIds: [],
    });
    setFormOpen(true);
  };

  // Handle edit
  const handleEdit = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      code: role.code,
      description: role.description || '',
      permissionIds: role.permissions.map((p) => p.id),
    });
    setFormOpen(true);
  };

  // Handle delete
  const handleDelete = (role: Role) => {
    setSelectedRole(role);
    setDeleteDialogOpen(true);
  };

  // Submit form
  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      if (selectedRole) {
        // Update
        await roleService.update(selectedRole.id, formData as UpdateRoleDTO);
        setSnackbar({
          open: true,
          message: 'Rôle modifié avec succès',
          severity: 'success',
        });
      } else {
        // Create
        await roleService.create(formData);
        setSnackbar({
          open: true,
          message: 'Rôle créé avec succès',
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
    if (!selectedRole) return;

    try {
      setIsSubmitting(true);
      await roleService.delete(selectedRole.id);
      setSnackbar({
        open: true,
        message: 'Rôle supprimé avec succès',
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

  // Toggle permission
  const togglePermission = (permissionId: string) => {
    setFormData((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(permissionId)
        ? prev.permissionIds.filter((id) => id !== permissionId)
        : [...prev.permissionIds, permissionId],
    }));
  };

  // Group permissions by module
  const permissionsByModule = permissions.reduce((acc, permission) => {
    if (!acc[permission.module]) {
      acc[permission.module] = [];
    }
    acc[permission.module].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  // Table columns
  const columns: Column<Role>[] = [
    {
      id: 'name',
      label: 'Nom',
      minWidth: 200,
      format: (value, row) => (
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {value}
          </Typography>
          {row.isSystem && (
            <Chip label="Système" size="small" color="warning" sx={{ mt: 0.5 }} />
          )}
        </Box>
      ),
    },
    {
      id: 'code',
      label: 'Code',
      minWidth: 120,
      format: (value) => (
        <Chip label={value} size="small" variant="outlined" />
      ),
    },
    {
      id: 'description',
      label: 'Description',
      minWidth: 250,
      hideOnMobile: true,
      format: (value) => (
        <Typography variant="body2" color="text.secondary" noWrap>
          {value || '—'}
        </Typography>
      ),
    },
    {
      id: 'permissions',
      label: 'Permissions',
      minWidth: 150,
      align: 'center',
      format: (value: Permission[]) => (
        <Chip
          label={`${value.length} permission${value.length > 1 ? 's' : ''}`}
          size="small"
          color="primary"
        />
      ),
    },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: 'auto' }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h5" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Key sx={{ fontSize: 32, color: 'primary.main' }} />
              Gestion des Rôles
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Définissez les rôles et leurs permissions
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleCreate}
          >
            Nouveau rôle
          </Button>
        </Box>

        {/* Search */}
        <TextField
          placeholder="Rechercher un rôle..."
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
              {roles.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Rôles
            </Typography>
          </Box>
          <Box
            sx={{
              px: 3,
              py: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.secondary.main, 0.1),
              border: 1,
              borderColor: alpha(theme.palette.secondary.main, 0.2),
            }}
          >
            <Typography variant="h4" fontWeight={700} color="secondary.main">
              {permissions.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Permissions
            </Typography>
          </Box>
        </Box>

        {/* Table */}
        <AdminDataTable
          columns={columns}
          data={filteredRoles}
          onEdit={handleEdit}
          onDelete={(role) => !role.isSystem && handleDelete(role)}
          getRowId={(row) => row.id}
          loading={loading}
          emptyMessage="Aucun rôle trouvé"
        />
      </Stack>

      {/* Form Modal */}
      <AdminFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        title={selectedRole ? 'Modifier le rôle' : 'Nouveau rôle'}
        isSubmitting={isSubmitting}
        maxWidth="md"
      >
        <Stack spacing={3}>
          <TextField
            label="Nom du rôle"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            fullWidth
          />
          <TextField
            label="Code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            required
            fullWidth
            helperText="Code unique (ex: ADMIN, USER, MANAGER)"
          />
          <TextField
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            multiline
            rows={2}
            fullWidth
          />

          {/* Permissions */}
          <Box>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>
              Permissions ({formData.permissionIds.length} sélectionnée{formData.permissionIds.length > 1 ? 's' : ''})
            </Typography>
            <Stack spacing={1}>
              {Object.entries(permissionsByModule).map(([module, modulePermissions]) => (
                <Accordion key={module}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography fontWeight={600}>
                      {module} ({modulePermissions.filter((p) => formData.permissionIds.includes(p.id)).length}/{modulePermissions.length})
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <FormGroup>
                      {modulePermissions.map((permission) => (
                        <FormControlLabel
                          key={permission.id}
                          control={
                            <Checkbox
                              checked={formData.permissionIds.includes(permission.id)}
                              onChange={() => togglePermission(permission.id)}
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2" fontWeight={500}>
                                {permission.name}
                              </Typography>
                              {permission.description && (
                                <Typography variant="caption" color="text.secondary">
                                  {permission.description}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      ))}
                    </FormGroup>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </Box>
        </Stack>
      </AdminFormModal>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer le rôle{' '}
            <strong>{selectedRole?.name}</strong> ?
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            Cette action est irréversible. Assurez-vous qu'aucun utilisateur n'a ce rôle.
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
