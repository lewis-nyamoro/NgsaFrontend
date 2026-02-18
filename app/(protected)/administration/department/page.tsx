/**
 * @fileoverview Departments Management Page
 * Interface for managing company departments
 */

"use client";

import { useState, useEffect, useCallback } from "react";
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
  FormControlLabel,
  Switch,
  useTheme,
  alpha,
  InputAdornment,
  Skeleton,
  Fade,
  Grow,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { Add, Search, Domain } from "@mui/icons-material";
import {
  AdminDataTable,
  Column,
} from "@/components/common/admin/AdminDataTable";
import { AdminFormModal } from "@/components/common/admin/AdminFormModal";
import { useDepartments } from "@/features/administration";
import type {
  Department,
  CreateDepartmentDTO,
  UpdateDepartmentDTO,
} from "@/features/administration/types";
import { PageTransition } from "@/components/common/transitions";
import { useAppSelector } from "@/store/hooks";
import { extractErrorMessage } from "@/lib/errorUtils";

export default function DepartmentsPage() {
  const theme = useTheme();

  // Architecture hybride: React Query + Redux
  const {
    departments,
    isLoading,
    error,
    isCacheValid,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    isCreating,
    isUpdating,
    isDeleting,
    refetch,
  } = useDepartments({ autoFetch: true });
  const currentUser = useAppSelector((state) => state.auth.user);

  // État local UI
  const [searchQuery, setSearchQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

const mockCompanies = [
  { id: "1db1d2b4-efa9-11f0-9fbe-40a8f0609b98", name: "Nyamoro SA" },
  { id: "2", name: "Tech Solutions" },
  { id: "3", name: "Finance Corp" },
  { id: "4", name: "Marketing Pro" },
];
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "info",
  });

  // Form state
  const [formData, setFormData] = useState<CreateDepartmentDTO>({
    name: "",
    code: "",
    description: "",
    colorCode: "#3B82F6",
    isDefault: false,
  });

  // Filtrage local (côté client)
  const filteredDepartments = departments.filter((dept) => {
    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase();
    return (
      dept.name.toLowerCase().includes(query) ||
      dept.code.toLowerCase().includes(query) ||
      dept.description?.toLowerCase().includes(query)
    );
  });

  // Afficher les erreurs
  useEffect(() => {
    if (error) {
      setSnackbar({
        open: true,
        message: error,
        severity: "error",
      });
    }
  }, [error]);

  // Handle create
  const handleCreate = () => {
    setSelectedDepartment(null);
    setFormData({
      name: "",
      code: "",
      description: "",
      colorCode: "#3B82F6",
      isDefault: false,
    });
    setFormOpen(true);
  };

  // Handle edit
  const handleEdit = (department: Department) => {
    setSelectedDepartment(department);
    setFormData({
      name: department.name,
      code: department.code,
      description: department.description || "",
      colorCode: department.colorCode,
      isDefault: department.isDefault,
    });
    setFormOpen(true);
  };

  // Handle delete
  const handleDelete = (department: Department) => {
    setSelectedDepartment(department);
    setDeleteDialogOpen(true);
  };

  // Submit form (utilise les mutations React Query + Redux)
  const handleSubmit = async () => {
    try {
      if (selectedDepartment) {
        // Update
        await updateDepartment(
          selectedDepartment.id,
          formData as UpdateDepartmentDTO,
        );
        setSnackbar({
          open: true,
          message: "Département modifié avec succès",
          severity: "success",
        });
      } else {
        // Create
        await createDepartment(formData);
        setSnackbar({
          open: true,
          message: "Département créé avec succès",
          severity: "success",
        });
      }

      setFormOpen(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, "Erreur lors de l'enregistrement"),
        severity: "error",
      });
    }
  };

  // Confirm delete (utilise la mutation React Query + Redux)
  const confirmDelete = async () => {
    if (!selectedDepartment) return;

    try {
      await deleteDepartment(selectedDepartment.id);
      setSnackbar({
        open: true,
        message: "Département supprimé avec succès",
        severity: "success",
      });
      setDeleteDialogOpen(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(error, "Erreur lors de la suppression"),
        severity: "error",
      });
    }
  };

  // Table columns
  const columns: Column<Department>[] = [
    {
      id: "name",
      label: "Nom",
      minWidth: 200,
      format: (value, row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: row.colorCode,
              flexShrink: 0,
            }}
          />
          <Typography variant="body2" fontWeight={600}>
            {value}
          </Typography>
          {row.isDefault && (
            <Chip
              label="Par défaut"
              size="small"
              color="primary"
              sx={{ ml: 1 }}
            />
          )}
        </Box>
      ),
    },
    {
      id: "code",
      label: "Code",
      minWidth: 100,
      format: (value) => <Chip label={value} size="small" variant="outlined" />,
    },
    {
      id: "description",
      label: "Description",
      minWidth: 250,
      hideOnMobile: true,
      format: (value) => (
        <Typography variant="body2" color="text.secondary" noWrap>
          {value || "—"}
        </Typography>
      ),
    },
    {
      id: "managerName",
      label: "Responsable",
      minWidth: 150,
      hideOnMobile: true,
      format: (value) => (
        <Typography variant="body2">{value || "—"}</Typography>
      ),
    },
  ];

  return (
    <PageTransition>
      <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: "auto" }}>
        <Stack spacing={3}>
          {/* Header */}
          <Fade in timeout={300}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box>
                <Typography
                  variant="h5"
                  fontWeight={800}
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <Domain sx={{ fontSize: 32, color: "primary.main" }} />
                  Gestion des Départements
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Organisez votre entreprise en départements
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleCreate}
                sx={{
                  transition: "all 0.2s",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: 4,
                  },
                }}
              >
                Nouveau département
              </Button>
            </Box>
          </Fade>

          {/* Search */}
          <Fade in timeout={400}>
            <TextField
              placeholder="Rechercher un département..."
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
          </Fade>

          {/* Stats */}
          <Fade in timeout={500}>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              {isLoading ? (
                <Box
                  sx={{
                    px: 3,
                    py: 2,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    border: 1,
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                    minWidth: 150,
                  }}
                >
                  <Skeleton variant="text" width={60} height={40} />
                  <Skeleton variant="text" width={100} height={20} />
                </Box>
              ) : (
                <Grow in timeout={600}>
                  <Box
                    sx={{
                      px: 3,
                      py: 2,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      border: 1,
                      borderColor: alpha(theme.palette.primary.main, 0.2),
                      transition: "all 0.3s",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: 4,
                      },
                    }}
                  >
                    <Typography
                      variant="h4"
                      fontWeight={700}
                      color="primary.main"
                    >
                      {departments.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Départements
                    </Typography>
                  </Box>
                </Grow>
              )}
            </Box>
          </Fade>

          {/* Table */}
          <AdminDataTable
            columns={columns}
            data={filteredDepartments}
            onEdit={handleEdit}
            onDelete={handleDelete}
            getRowId={(row) => row.id}
            loading={isLoading}
            emptyMessage="Aucun département trouvé"
          />
        </Stack>

        {/* Form Modal */}
        <AdminFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
          title={
            selectedDepartment
              ? "Modifier le département"
              : "Nouveau département"
          }
          isSubmitting={isCreating || isUpdating}
        >
          <Stack spacing={3}>
            <TextField
              label="Nom du département"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              fullWidth
            />
            <TextField
              label="Code"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value.toUpperCase() })
              }
              required
              fullWidth
              helperText="Code unique (ex: RH, IT, FIN)"
            />

            <FormControl fullWidth size="small">
              <InputLabel>Companie</InputLabel>
              <Select
                value={formData.companyId}
                onChange={(e) => (setFormData({ ...formData, companyId: e.target.value }))}
                label="Companie"
              >
                <MenuItem value="">Toute les companies</MenuItem>
                {mockCompanies.map((company) => (
                  <MenuItem key={company.id} value={company.id}>
                    {company.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              multiline
              rows={3}
              fullWidth
            />
            <Box>
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                Couleur
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {[
                  "#3B82F6",
                  "#10B981",
                  "#F59E0B",
                  "#EF4444",
                  "#8B5CF6",
                  "#EC4899",
                ].map((color) => (
                  <Box
                    key={color}
                    onClick={() =>
                      setFormData({ ...formData, colorCode: color })
                    }
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1,
                      bgcolor: color,
                      cursor: "pointer",
                      border: 3,
                      borderColor:
                        formData.colorCode === color
                          ? "primary.main"
                          : "transparent",
                      "&:hover": {
                        transform: "scale(1.1)",
                      },
                      transition: "all 0.2s",
                    }}
                  />
                ))}
              </Box>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isDefault}
                  onChange={(e) =>
                    setFormData({ ...formData, isDefault: e.target.checked })
                  }
                />
              }
              label="Département par défaut"
            />
          </Stack>
        </AdminFormModal>

        {/* Delete Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
        >
          <DialogTitle>Confirmer la suppression</DialogTitle>
          <DialogContent>
            <Typography>
              Êtes-vous sûr de vouloir supprimer le département{" "}
              <strong>{selectedDepartment?.name}</strong> ?
            </Typography>
            <Alert severity="warning" sx={{ mt: 2 }}>
              Cette action est irréversible. Assurez-vous qu'aucun document ou
              utilisateur n'est lié à ce département.
            </Alert>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Annuler
            </Button>
            <Button
              onClick={confirmDelete}
              color="error"
              variant="contained"
              disabled={isDeleting}
            >
              {isDeleting ? "Suppression..." : "Supprimer"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </PageTransition>
  );
}
