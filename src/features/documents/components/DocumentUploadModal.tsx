/**
 * @fileoverview Document Upload Modal Component
 * Modal for uploading documents with AI processing option
 */

'use client';

import { useState, useRef } from 'react';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Paper,
  LinearProgress,
  Chip,
  Switch,
  FormControlLabel,
  Tooltip,
  Alert,
} from '@mui/material';
import { Close, CloudUpload, AttachFile, Delete, AutoAwesome, Info } from '@mui/icons-material';
import { ButtonLoader } from '@/components/common/loaders';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/fr';


// ============================================
// TYPES
// ============================================

export interface UploadFormData {
  files: File[];
  category: string;
  description: string;
  tags: string[];
  isMomentFort: boolean;
  isRoutine: boolean;
  deadLine: Dayjs | null;
  planId: string;
  sourceType: string;
  useAI: boolean;
}

export interface DocumentUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: UploadFormData) => void;
  categories?: string[];
  sourceTypes?: string[];
  plans?: { id: string; name: string }[];
  isUploading?: boolean;
  uploadProgress?: number;
}

// ============================================
// CONSTANTS
// ============================================

const defaultCategories = ['RAPPORT', 'FACTURE', 'CONTRAT', 'COURRIER', 'RH', 'FINANCE', 'JURIDIQUE', 'TECHNIQUE', 'AUTRE'];
const defaultSourceTypes = ['upload', 'mail', 'scan', 'import', 'api'];
const defaultPlans = [
  { id: '1001', name: 'Plan Standard' },
  { id: '1002', name: 'Plan Premium' },
  { id: '1005', name: 'Plan Gold Personnalisé' },
];

// ============================================
// COMPONENT
// ============================================

export function DocumentUploadModal({
  open,
  onClose,
  onSubmit,
  categories = defaultCategories,
  sourceTypes = defaultSourceTypes,
  plans = defaultPlans,
  isUploading = false,
  uploadProgress = 0,
}: DocumentUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form state
  const [files, setFiles] = useState<File[]>([]);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isMomentFort, setIsMomentFort] = useState(false);
  const [isRoutine, setIsRoutine] = useState(true);
  const [deadLine, setDeadLine] = useState<Dayjs | null>(null);
  const [planId, setPlanId] = useState('');
  const [sourceType, setSourceType] = useState('upload');
  const [useAI, setUseAI] = useState(false);

  const isMultiUpload = files.length > 1;
  const effectiveUseAI = isMultiUpload ? true : useAI;

  // When useAI is enabled, other fields become optional
  const isFieldDisabled = effectiveUseAI || isUploading || isMultiUpload;
  const isFieldRequired = !effectiveUseAI;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = () => {
    if (newTag && !tags.includes(newTag)) {
      setTags([...tags, newTag]);
      setNewTag('');
    }
  };

  const resetForm = () => {
    setFiles([]);
    setCategory('');
    setDescription('');
    setTags([]);
    setIsMomentFort(false);
    setIsRoutine(true);
    setDeadLine(null);
    setPlanId('');
    setSourceType('upload');
    setUseAI(false);
  };

  const handleSubmit = () => {
    onSubmit({ 
      files,
      category, 
      description, 
      tags, 
      isMomentFort, 
      isRoutine, 
      deadLine, 
      planId, 
      sourceType, 
      useAI: effectiveUseAI,
    });
    resetForm();
  };

  const handleClose = () => {
    if (!isUploading) {
      resetForm();
      onClose();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles(Array.from(e.dataTransfer.files));
    }
  };

  // Check if form is valid
  const isFormValid = files.length > 0 && planId != '' && (isMultiUpload || effectiveUseAI || (category !== '' && sourceType !== ''));
  console.log("is form valid ", isFormValid, "plan id  ", typeof(planId))
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box component="span" sx={{ fontWeight: 600 }}>Importer un document</Box>
          <IconButton onClick={handleClose} disabled={isUploading}>
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={3} sx={{ opacity: isUploading ? 0.6 : 1 }}>
            {/* AI Mode Toggle */}
            <Paper 
              sx={{ 
                p: 2, 
                bgcolor: effectiveUseAI ? 'primary.lighter' : 'grey.50',
                border: '1px solid',
                borderColor: effectiveUseAI ? 'primary.main' : 'divider',
                borderRadius: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <AutoAwesome sx={{ color: effectiveUseAI ? 'primary.main' : 'grey.500' }} />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600}>
                      Traitement par IA
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      L&apos;IA analysera et classifiera automatiquement votre document
                    </Typography>
                  </Box>
                </Box>
                <Tooltip 
                  title="Quand activé, l'IA extrait automatiquement les métadonnées (catégorie, tags, description) du document. Les champs manuels deviennent optionnels."
                  arrow
                  placement="left"
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={effectiveUseAI}
                        onChange={(e) => setUseAI(e.target.checked)}
                        disabled={isUploading || isMultiUpload}
                        color="primary"
                      />
                    }
                    label=""
                  />
                </Tooltip>
              </Box>
            </Paper>

            {isMultiUpload && (
              <Alert severity="info" icon={<Info />}>
                <Typography variant="body2">
                  <strong>Upload multiple :</strong> les champs sont désactivés. L&apos;IA analysera les fichiers
                  et remplira automatiquement les métadonnées.
                </Typography>
              </Alert>
            )}

            {effectiveUseAI && (
              <Alert severity="info" icon={<Info />}>
                <Typography variant="body2">
                  <strong>Mode IA activé :</strong> Seul le fichier est requis. L&apos;IA analysera le contenu 
                  pour extraire automatiquement la catégorie, les tags et la description.
                </Typography>
              </Alert>
            )}

            {/* Drop Zone */}
            <Paper
              sx={{
                p: 4,
                border: '2px dashed',
                borderColor: files.length > 0 ? 'success.main' : 'primary.light',
                borderRadius: 2,
                textAlign: 'center',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                bgcolor: files.length > 0 ? 'success.lighter' : 'transparent',
                '&:hover': { borderColor: 'primary.main', bgcolor: files.length > 0 ? 'success.lighter' : 'primary.lighter' },
                pointerEvents: isUploading ? 'none' : 'auto',
              }}
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              <CloudUpload sx={{ fontSize: 48, color: files.length > 0 ? 'success.main' : 'primary.main', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight={600}>
                {files.length > 0 ? `${files.length} fichier(s) sélectionné(s)` : 'Glissez votre fichier ici'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ou cliquez pour parcourir
              </Typography>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                multiple
                onChange={handleFileChange}
              />
            </Paper>

            {/* Selected File */}
            {files.length > 0 && (
              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Stack spacing={1}>
                  {files.map((f, idx) => (
                    <Box key={`${f.name}-${idx}`} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <AttachFile sx={{ color: 'success.main' }} />
                      <Box flex={1}>
                        <Typography variant="body2" fontWeight={500} noWrap>
                          {f.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {(f.size / 1024).toFixed(1)} KB • {f.type || 'Type inconnu'}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={() => handleRemoveFile(idx)} disabled={isUploading}>
                        <Delete fontSize="small" color="error" />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            )}

            {/* Upload Progress */}
            {isUploading && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Téléchargement en cours...</Typography>
                  <Typography variant="body2" fontWeight={600}>{uploadProgress}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={uploadProgress} />
              </Box>
            )}

            {/* Plan - Always active (not affected by useAI) */}
            <FormControl fullWidth>
              <InputLabel>Plan</InputLabel>
              <Select
                value={planId}
                label="Plan"
                onChange={(e) => setPlanId(e.target.value)}
                disabled={isUploading}
              >
                <MenuItem value="">Aucun</MenuItem>
                {plans.map((plan) => (
                  <MenuItem key={plan.id} value={plan.id}>{plan.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Form Fields - Grayed out when useAI is true */}
            <Box sx={{ opacity: effectiveUseAI || isMultiUpload ? 0.5 : 1, pointerEvents: isUploading || effectiveUseAI || isMultiUpload ? 'none' : 'auto' }}>
              <Stack spacing={2.5}>
                {/* Row 1: Category & Source Type */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <FormControl fullWidth required={isFieldRequired}>
                    <InputLabel>Catégorie {effectiveUseAI && '(auto)'}</InputLabel>
                    <Select
                      value={category}
                      label={`Catégorie ${effectiveUseAI ? '(auto)' : ''}`}
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={isFieldDisabled}
                    >
                      {categories.map((cat) => (
                        <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth required={isFieldRequired}>
                    <InputLabel>Source</InputLabel>
                    <Select
                      value={sourceType}
                      label="Source"
                      onChange={(e) => setSourceType(e.target.value)}
                      disabled={isFieldDisabled}
                    >
                      {sourceTypes.map((src) => (
                        <MenuItem key={src} value={src}>
                          {src.charAt(0).toUpperCase() + src.slice(1)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                {/* Deadline */}
                <DatePicker
                  label="Date limite"
                  value={deadLine}
                  onChange={(newValue) => setDeadLine(newValue)}
                  disabled={isFieldDisabled}
                  slotProps={{
                    textField: { fullWidth: true },
                  }}
                />

                {/* Row 3: Switches */}
                <Box sx={{ display: 'flex', gap: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isRoutine}
                        onChange={(e) => setIsRoutine(e.target.checked)}
                        disabled={isFieldDisabled}
                      />
                    }
                    label={
                      <Tooltip title="Document récurrent ou de routine">
                        <Typography variant="body2">Document routine</Typography>
                      </Tooltip>
                    }
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isMomentFort}
                        onChange={(e) => setIsMomentFort(e.target.checked)}
                        disabled={isFieldDisabled}
                        color="warning"
                      />
                    }
                    label={
                      <Tooltip title="Marquer comme moment fort / document important">
                        <Typography variant="body2">Moment fort</Typography>
                      </Tooltip>
                    }
                  />
                </Box>

                {/* Description */}
                <TextField
                  label={`Description ${effectiveUseAI ? '(auto)' : '(optionnel)'}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  multiline
                  rows={2}
                  fullWidth
                  disabled={isFieldDisabled}
                />

                {/* Tags */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Tags {effectiveUseAI && <Chip label="auto" size="small" sx={{ height: 18, fontSize: '0.65rem' }} />}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      size="small"
                      placeholder="Ajouter un tag"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      disabled={isFieldDisabled}
                      sx={{ flex: 1 }}
                    />
                    <Button variant="outlined" onClick={handleAddTag} disabled={isFieldDisabled || !newTag}>
                      Ajouter
                    </Button>
                  </Box>
                  {tags.length > 0 && (
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {tags.map((tag) => (
                        <Chip
                          key={tag}
                          label={tag}
                          size="small"
                          onDelete={() => setTags(tags.filter((t) => t !== tag))}
                          disabled={isFieldDisabled}
                        />
                      ))}
                    </Stack>
                  )}
                </Box>
              </Stack>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={isUploading}>
            Annuler
          </Button>
          <ButtonLoader
            variant="contained" 
            onClick={handleSubmit} 
            disabled={!isFormValid}
            loading={isUploading}
            loadingText="Upload en cours..."
            startIcon={<CloudUpload />}
          >
            {effectiveUseAI ? 'Analyser avec IA' : 'Uploader'}
          </ButtonLoader>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}
