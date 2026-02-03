/**
 * Modal pour créer ou éditer un dossier
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { Folder, CreateFolderRequest, UpdateFolderRequest } from '@/types/folder';

interface FolderFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateFolderRequest | UpdateFolderRequest) => Promise<void>;
  folder?: Folder | null;
  parentFolder?: Folder | null;
  departments?: Array<{ id: string; name: string; code: string }>;
}

export const FolderFormModal: React.FC<FolderFormModalProps> = ({
  open,
  onClose,
  onSubmit,
  folder,
  parentFolder,
  departments = [],
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    departmentId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const isEditMode = Boolean(folder);
  const title = isEditMode
    ? 'Modifier le dossier'
    : parentFolder
    ? `Créer un sous-dossier dans "${parentFolder.name}"`
    : 'Créer un nouveau dossier';

  useEffect(() => {
    if (folder) {
      setFormData({
        name: folder.name,
        description: folder.description || '',
        departmentId: folder.department?.id || '',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        departmentId: '',
      });
    }
    setErrors({});
  }, [folder, open]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom du dossier est requis';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Le nom doit contenir au moins 2 caractères';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Le nom ne peut pas dépasser 100 caractères';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'La description ne peut pas dépasser 500 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    if (!validate()) return;
console.log("isloading", isLoading)
    try {
      const submitData: CreateFolderRequest | UpdateFolderRequest = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        departmentId: formData.departmentId || undefined,
      };

      if (!isEditMode && parentFolder) {
        (submitData as CreateFolderRequest).parentId = parentFolder.id;
      }

      await onSubmit(submitData);
      setIsLoading(false);
      handleClose();
    } catch (error) {
      console.error('Error submitting folder:', error);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', description: '', departmentId: '' });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
        }}
      >
        <Box component="span" sx={{ fontWeight: 600 }}>
          {title}
        </Box>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          {/* Nom du dossier */}
          <TextField
            label="Nom du dossier"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name || `${formData.name.length}/100 caractères`}
            fullWidth
            disabled = {isLoading}
            autoFocus
            required
            placeholder="Ex: Rapports Financiers 2026"
          />

          {/* Description */}
          <TextField
            label="Description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            error={Boolean(errors.description)}
            helperText={errors.description || `${formData.description.length}/500 caractères`}
            fullWidth
            multiline
              disabled = {isLoading}
            rows={3}
            placeholder="Description optionnelle du dossier..."
          />

          {/* Département */}
          {departments.length > 0 && (
            <FormControl fullWidth>
              <InputLabel>Département (optionnel)</InputLabel>
              <Select
                value={formData.departmentId}
                onChange={(e) => handleChange('departmentId', e.target.value)}
                label="Département (optionnel)"
              >
                <MenuItem value="">
                  <em>Aucun département</em>
                </MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {/* Informations sur le parent */}
          {parentFolder && !isEditMode && (
            <Box
              sx={{
                p: 2,
                bgcolor: 'primary.light',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'primary.main',
              }}
            >
              <Box sx={{ fontSize: '12px', color: 'primary.dark', fontWeight: 600, mb: 0.5 }}>
                Dossier parent
              </Box>
              <Box sx={{ fontSize: '14px', color: 'text.primary' }}>
                {parentFolder.path}
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={isLoading}>
          Annuler
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={isLoading || !formData.name.trim()}
          startIcon={isLoading ? <CircularProgress size={16} /> : null}
        >
          {isLoading ? 'En cours...' : isEditMode ? 'Enregistrer' : 'Créer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FolderFormModal;
