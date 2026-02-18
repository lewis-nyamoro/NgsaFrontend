/**
 * @fileoverview Document Upload Modal Component
 * Modal for uploading documents with AI processing option
 */

'use client';

import { useState, useRef, useEffect } from 'react';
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
  Tabs,
  Tab,
  Fade,
  Autocomplete,
  InputAdornment,
  Avatar,
  ListItem,
  List,
  ListItemAvatar,
  ListItemSecondaryAction,
  ListItemText,
  Divider,
  alpha,
} from '@mui/material';
import {
  Close,
  Link as LinkIcon,
  CloudUpload,
  AttachFile,
  Delete,
  AutoAwesome,
  Info,
  PersonAdd,
  People,
  Upload
} from '@mui/icons-material';
import { ButtonLoader } from '@/components/common/loaders';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/fr';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCredentials, setLoading } from '@/store/slices/authSlice';
import { authService } from '@/features/auth/services/authService';
import { json } from 'stream/consumers';
import { Department } from '../types';
import { ACCEPT_ATTRIBUTE, isFileAllowed } from '../utils/fileValidation';

// ============================================
// TYPES
// ============================================

export interface UploadFormData {
  files: File[];
  category: string;
  description: string;
  tags: string[];
  isPublicForDepartment: boolean;
  isPublicForAllDepartment: boolean;
  deadLine: Dayjs | null;
  planId: string;
  sourceType: string;
  useAI: boolean;
  departmentId?: string;
}

export interface QuickShareFormData {
  files: File[];
  recipients: number[];
}

export interface DocumentUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: UploadFormData) => void;
  onQuickShareSubmit: (data: QuickShareFormData) => void;
  categories?: string[];
  sourceTypes?: string[];
  plans?: { id: string; name: string }[];
  isUploading?: boolean;
  uploadProgress?: number;
  mode?: 'upload' | 'quick-share';
  availableUsers?: Array<{ id: string; email: string; name: string; avatar?: string }>;
  isLoadingUsers?: boolean;
  uploadFiles?: File[];
  departments?: Partial<Department>[];  
}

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

export interface PrintableUser {
  id: string;
  email: string;
  name: string;
  avatar?: string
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
// ============================================
// CONSTANTS
// ============================================

const defaultCategories = ['RAPPORT', 'FACTURE', 'CONTRAT', 'COURRIER', 'RH', 'FINANCE', 'JURIDIQUE', 'TECHNIQUE', 'AUTRE'];
const defaultSourceTypes = ['upload',  'scan'];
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
  onQuickShareSubmit,
  categories = defaultCategories,
  sourceTypes = defaultSourceTypes,
  plans = defaultPlans,
  isUploading = false,
  availableUsers = [],
  uploadProgress = 0,
  isLoadingUsers = false,
  mode = 'upload', // 'upload' | 'quick-share'
  uploadFiles,
  departments,
}: DocumentUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  // Synchronize files state with uploadFiles prop
  useEffect(() => {
    if (uploadFiles) {
      setFiles(uploadFiles);
    }
  }, [uploadFiles]);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isPublicForDepartment, setIsPublicForDepartment] = useState(false);
  const [isPublicForAllDepartment, setIsPublicForAllDepartment] = useState(false);
  const [isRoutine, setIsRoutine] = useState(false);
  const [deadLine, setDeadLine] = useState<Dayjs | null>(null);
  const [planId, setPlanId] = useState('');
  const [sourceType, setSourceType] = useState('upload');
  const [useAI, setUseAI] = useState(false);
  const [department, setDepartment] = useState<string>('');

  // Tab state
  const [activeTab, setActiveTab] = useState( mode === 'upload' ? 0 : 1);

  // User sharing states
  const [selectedUsers, setSelectedUsers] = useState<ShareUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState<PrintableUser | null>(null);
  const [defaultPermission, setDefaultPermission] = useState<SharePermission>('VIEW');
  const [isSharing, setIsSharing] = useState(false);

  const isMultiUpload = files.length > 1;
  const effectiveUseAI = isMultiUpload ? true : useAI;

  // When useAI is enabled, other fields become optional
  const isFieldDisabled = effectiveUseAI || isUploading || isMultiUpload;
  const isFieldRequired = !effectiveUseAI;

  
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  // Hydrate auth state from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const token = authService.getToken();
    const storedUser = authService.getStoredUser();

    if (token && storedUser && !isAuthenticated) {
      dispatch(
        setCredentials({
          user: storedUser,
          token,
          refreshToken: null,
        })
      );
    }

    dispatch(setLoading(false));
  }, [dispatch, isAuthenticated]);

  // Don't render if not authenticated
  if (!isAuthenticated) {
    return null;
  }
  

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const all = Array.from(e.target.files);
      const rejected = all.filter((f) => !isFileAllowed(f));
      const accepted = all.filter(isFileAllowed);
      if (rejected.length > 0) {
        setFileError(`Format non autorisé : ${rejected.map((f) => f.name).join(', ')}`);
      } else {
        setFileError(null);
      }
      if (accepted.length > 0) setFiles(accepted);
      e.target.value = '';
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
    setSelectedUsers([]);
    setCategory('');
    setDescription('');
    setTags([]);
    setIsPublicForDepartment(false);
    setIsPublicForAllDepartment(false);
    setDeadLine(null);
    setError(null);
    setSuccess(null);
    setPlanId('');
    setSourceType('upload');
    setUseAI(false);
  };

  const handleSubmit = () => {

    if(activeTab===0 && isFormValid){
      onSubmit({
        files,
        category,
        description,
        tags,
        isPublicForDepartment,
        isPublicForAllDepartment,
        deadLine,
        planId,
        sourceType,
        useAI: effectiveUseAI,
        departmentId: department || undefined,
      });
      resetForm();
    }
    else if(activeTab===1 && isQuickShareFormValid){
      onQuickShareSubmit({
        files,
        recipients: selectedUsers.map(u => parseInt(u.id)),});
      resetForm();
    }
  };
  
  // ============================================
  // USER SHARING HANDLERS
  // ============================================

  const addUser = (userOption: PrintableUser) => {
    // Check if user already added
    if (selectedUsers.some(u => u.id === userOption.id)) {
      setError('Cet utilisateur a déjà été ajouté');
      return;
    }

    setSelectedUsers(prev => [...prev, {
      ...userOption,
      permission: defaultPermission,
    }]);
    setSearchValue(null);
  };

  const handleAddUser = (option?: PrintableUser) => {
    if (option) addUser(option);
  };

  const handleRemoveUser = (userId: string) => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  };

  const handleChangeUserPermission = (userId: string, permission: SharePermission) => {
    setSelectedUsers(prev => prev.map(u =>
      u.id === userId ? { ...u, permission } : u
    ));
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
      const all = Array.from(e.dataTransfer.files);
      const rejected = all.filter((f) => !isFileAllowed(f));
      const accepted = all.filter(isFileAllowed);
      if (rejected.length > 0) {
        setFileError(`Format non autorisé : ${rejected.map((f) => f.name).join(', ')}`);
      } else {
        setFileError(null);
      }
      if (accepted.length > 0) setFiles(accepted);
    }
  };


  // Filter out already selected users and document owner from available users
  const storedUser = authService.getStoredUser();
  let userId = '';
  var filteredAvailableUsers: PrintableUser[] = [];

  if (storedUser) {
    userId = storedUser.id?.toString();
    filteredAvailableUsers = availableUsers.filter(
      u => !selectedUsers.some(su => su.id === u.id) && u.id !== userId
    );
  }
  // Check if form is valid
  const isFormValid = files.length > 0 && planId != '' && (isMultiUpload || effectiveUseAI || (category !== '' && sourceType !== ''));
  const isQuickShareFormValid = files.length > 0 && selectedUsers.length > 0;

  console.log("departmentOptions", departments);
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box component="span" sx={{ fontWeight: 600 }}>Importer un document</Box>
          <IconButton onClick={handleClose} disabled={isUploading}>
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
            icon={<Upload sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Upload"
          />
          <Tab
            icon={<PersonAdd sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Partage Direct"
          />
        </Tabs>


        {/* Tab 0: Normal Upload */}
        {activeTab === 0 && (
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
                  accept={ACCEPT_ATTRIBUTE}
                  onChange={handleFileChange}
                />
              </Paper>

              {fileError && (
                <Alert severity="error" onClose={() => setFileError(null)} sx={{ mt: 1 }}>
                  {fileError}
                </Alert>
              )}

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

                            {/* Row 3: Switches - Not affected by useAI */}
              <Box sx={{ display: 'flex', gap: 3 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isPublicForDepartment}
                      onChange={(e) => setIsPublicForDepartment(e.target.checked)}
                      disabled={isUploading}
                    />
                  }
                  label={
                    <Tooltip title="disponible sans restriction a tout les membres du departement ">
                      <Typography variant="body2">Partage avec le departements </Typography>
                    </Tooltip>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={isPublicForAllDepartment}
                      onChange={(e) => setIsPublicForAllDepartment(e.target.checked)}
                      disabled={isUploading}
                      color="warning"
                    />
                  }
                  label={
                    <Tooltip title="Le document sera automatiquement visible dans les autre departements sans restriction ">
                      <Typography variant="body2">Public visible par d'autres départements</Typography>
                    </Tooltip>
                  }
                />
              </Box>

              {/* Form Fields - Grayed out when useAI is true */}
              <Box sx={{ opacity: effectiveUseAI || isMultiUpload ? 0.5 : 1, pointerEvents: isUploading || effectiveUseAI || isMultiUpload ? 'none' : 'auto' }}>
                <Stack spacing={2.5}>
                  {/* Row 1: Category & Source Type */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>Départements </InputLabel>
                      <Select
                        value={department}
                        label={`Département`}
                        onChange={(e) => setDepartment(e.target.value)}
                        disabled={isFieldDisabled}
                      >
                        {departments?.map((dept) => (
                          <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>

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

                  </Stack>
              </Box>



              {/* Form Fields - Grayed out when useAI is true */}
              <Box sx={{ opacity: effectiveUseAI || isMultiUpload ? 0.5 : 1, pointerEvents: isUploading || effectiveUseAI || isMultiUpload ? 'none' : 'auto' }}>
                <Stack spacing={2.5}>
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
        )}


        {/* Tab 1: Quick Share with Users */}
        {activeTab === 1 && (
          <DialogContent dividers>
            <Fade in={activeTab === 1}>
              <Stack spacing={3} sx={{ opacity: isUploading ? 0.6 : 1 }}>
                {/* AI Mode Toggle */}
                {/* <Paper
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
                )} */}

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
                    accept={ACCEPT_ATTRIBUTE}
                    onChange={handleFileChange}
                  />
                </Paper>

                {fileError && (
                  <Alert severity="error" onClose={() => setFileError(null)} sx={{ mt: 1 }}>
                    {fileError}
                  </Alert>
                )}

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
                        <Box 
                          component="li" 
                          key={key} {...otherProps} 
                          sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
                          onClick={(e) => {handleAddUser(option);}}
                          >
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
                </Box>

                <Box>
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

              </Stack>
            </Fade>
          </DialogContent>
        )}

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={isUploading}>
            Annuler
          </Button>
          <ButtonLoader
            variant="contained"
            onClick={handleSubmit}
            disabled={!isFormValid && !isQuickShareFormValid}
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

