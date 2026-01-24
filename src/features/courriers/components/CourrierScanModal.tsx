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
  Paper,
  LinearProgress,
  Alert,
  Chip,
  Avatar,
  Stepper,
  Step,
  StepLabel,
  TextField,
  alpha,
  CircularProgress,
} from '@mui/material';
import {
  Close,
  CameraAlt,
  CloudUpload,
  Scanner,
  AutoAwesome,
  CheckCircle,
  Warning,
  Info,
  ArrowForward,
  ArrowBack,
  Refresh,
} from '@mui/icons-material';

interface ScanResult {
  confidence: number;
  type: 'opportunity' | 'problem' | 'information' | 'urgent';
  summary: string;
  sender?: string;
  recipient?: string;
  date?: string;
  reference?: string;
  keywords: string[];
  suggestedAction?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface CourrierScanModalProps {
  open: boolean;
  onClose: () => void;
  onScanComplete: (data: {
    file: File;
    scanResult: ScanResult;
    physicalLocation?: string;
  }) => void;
}

const steps = ['Scanner le courrier', 'Analyse IA', 'Validation'];

export function CourrierScanModal({ open, onClose, onScanComplete }: CourrierScanModalProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [physicalLocation, setPhysicalLocation] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setActiveStep(1);

    try {
      // Simulation de l'analyse IA
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Résultat simulé de l'analyse IA
      const mockResult: ScanResult = {
        confidence: 0.92,
        type: 'opportunity',
        summary: 'Proposition de partenariat commercial pour l\'extension de nos services dans la région de l\'Ouest. Le partenaire propose une collaboration sur 3 ans avec un investissement initial de 50M FCFA.',
        sender: 'SARL TECH SOLUTIONS',
        recipient: 'Direction Générale',
        date: new Date().toISOString().split('T')[0],
        reference: 'REF-2024-001',
        keywords: ['partenariat', 'investissement', 'expansion', 'commercial'],
        suggestedAction: 'Affecter au Directeur Commercial pour étude de faisabilité',
        priority: 'high',
      };

      setScanResult(mockResult);
      setActiveStep(2);
    } catch (error) {
      console.error('Erreur lors de l\'analyse:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleValidate = () => {
    if (selectedFile && scanResult) {
      onScanComplete({
        file: selectedFile,
        scanResult,
        physicalLocation: physicalLocation || undefined,
      });
      handleClose();
    }
  };

  const handleClose = () => {
    setActiveStep(0);
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanResult(null);
    setPhysicalLocation('');
    onClose();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'opportunity':
        return <AutoAwesome sx={{ color: '#099F69' }} />;
      case 'problem':
        return <Warning sx={{ color: '#D02241' }} />;
      case 'urgent':
        return <Warning sx={{ color: '#F68D2A' }} />;
      default:
        return <Info sx={{ color: '#3385F0' }} />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'Opportunité';
      case 'problem':
        return 'Problème';
      case 'urgent':
        return 'Urgent';
      default:
        return 'Information';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return '#D02241';
      case 'high':
        return '#F68D2A';
      case 'medium':
        return '#3385F0';
      default:
        return '#77878F';
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Scannez ou importez une photo du courrier pour analyse automatique par l'IA
            </Typography>

            {!previewUrl ? (
              <Paper
                sx={{
                  p: 4,
                  border: '2px dashed',
                  borderColor: 'divider',
                  borderRadius: 2,
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: alpha('#3385F0', 0.02),
                  },
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Scanner sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                  Scanner le courrier
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Cliquez pour sélectionner un fichier ou utilisez votre scanner
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                  <Chip icon={<CameraAlt />} label="Photo" />
                  <Chip icon={<CloudUpload />} label="Fichier" />
                  <Chip icon={<Scanner />} label="Scanner" />
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                  Formats acceptés: PDF, JPG, PNG (max 10MB)
                </Typography>
              </Paper>
            ) : (
              <Box>
                <Paper
                  sx={{
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    position: 'relative',
                  }}
                >
                  <Box
                    component="img"
                    src={previewUrl}
                    alt="Preview"
                    sx={{
                      width: '100%',
                      maxHeight: 400,
                      objectFit: 'contain',
                      borderRadius: 1,
                    }}
                  />
                  <IconButton
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      bgcolor: 'background.paper',
                      '&:hover': { bgcolor: 'background.paper' },
                    }}
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                  >
                    <Close />
                  </IconButton>
                </Paper>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                  <CheckCircle sx={{ color: '#099F69' }} />
                  <Typography variant="body2" fontWeight={500}>
                    {selectedFile?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ({(selectedFile?.size || 0 / 1024 / 1024).toFixed(2)} MB)
                  </Typography>
                </Box>
              </Box>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: 4 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: alpha('#3385F0', 0.1),
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <AutoAwesome sx={{ fontSize: 40, color: '#3385F0' }} />
              </Avatar>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                Analyse en cours...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                L'IA NYAMORO analyse le contenu du courrier
              </Typography>
            </Box>

            <LinearProgress />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  Extraction du texte...
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  Identification de l'expéditeur et du destinataire...
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  Analyse de la pertinence et du contexte...
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  Génération du résumé...
                </Typography>
              </Box>
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {scanResult && (
              <>
                <Paper
                  sx={{
                    p: 3,
                    bgcolor: alpha('#099F69', 0.05),
                    border: '1px solid',
                    borderColor: alpha('#099F69', 0.2),
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Avatar sx={{ bgcolor: '#099F69' }}>
                      <CheckCircle />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        Analyse terminée
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Confiance: {(scanResult.confidence * 100).toFixed(0)}%
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip
                      icon={getTypeIcon(scanResult.type)}
                      label={getTypeLabel(scanResult.type)}
                      size="small"
                    />
                    <Chip
                      label={`Priorité: ${scanResult.priority.toUpperCase()}`}
                      size="small"
                      sx={{
                        bgcolor: alpha(getPriorityColor(scanResult.priority), 0.1),
                        color: getPriorityColor(scanResult.priority),
                      }}
                    />
                  </Box>
                </Paper>

                <Box>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Résumé généré par l'IA
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">{scanResult.summary}</Typography>
                  </Paper>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Expéditeur
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {scanResult.sender || 'Non identifié'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Destinataire
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {scanResult.recipient || 'Non identifié'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Date
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {scanResult.date || 'Non identifiée'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Référence
                    </Typography>
                    <Typography variant="body2" fontWeight={500}>
                      {scanResult.reference || 'Aucune'}
                    </Typography>
                  </Box>
                </Box>

                <Box>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Mots-clés identifiés
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {scanResult.keywords.map((keyword, index) => (
                      <Chip key={index} label={keyword} size="small" variant="outlined" />
                    ))}
                  </Box>
                </Box>

                {scanResult.suggestedAction && (
                  <Alert severity="info" icon={<AutoAwesome />}>
                    <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>
                      Action suggérée
                    </Typography>
                    <Typography variant="body2">{scanResult.suggestedAction}</Typography>
                  </Alert>
                )}

                <TextField
                  label="Emplacement physique (optionnel)"
                  value={physicalLocation}
                  onChange={(e) => setPhysicalLocation(e.target.value)}
                  placeholder="Ex: Armoire A, Étagère 3, Classeur 2024"
                  fullWidth
                  helperText="Indiquez où le courrier physique sera archivé"
                />
              </>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <Scanner />
            </Avatar>
            <Typography variant="h6" fontWeight={600}>
              Scanner un courrier
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small" disabled={isAnalyzing}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <Box sx={{ px: 3, pt: 2 }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <DialogContent dividers sx={{ minHeight: 400 }}>
        {renderStepContent()}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        {activeStep === 0 && (
          <>
            <Button onClick={handleClose}>Annuler</Button>
            <Button
              variant="contained"
              onClick={handleScan}
              disabled={!selectedFile}
              endIcon={<ArrowForward />}
            >
              Analyser
            </Button>
          </>
        )}

        {activeStep === 1 && (
          <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Veuillez patienter...
            </Typography>
          </Box>
        )}

        {activeStep === 2 && (
          <>
            <Button
              onClick={() => {
                setActiveStep(0);
                setScanResult(null);
              }}
              startIcon={<Refresh />}
            >
              Recommencer
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button onClick={handleClose}>Annuler</Button>
            <Button
              variant="contained"
              onClick={handleValidate}
              startIcon={<CheckCircle />}
              color="success"
            >
              Valider et enregistrer
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
