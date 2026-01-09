'use client';

import { useState } from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  TextField, 
  Box, 
  Typography,
  MenuItem,
  IconButton,
  Avatar,
  Stepper,
  Step,
  StepLabel,
  Radio,
  RadioGroup,
  FormControlLabel,
  Paper,
  alpha,
  Chip
} from '@mui/material';
import { 
  Close, 
  Business, 
  Add, 
  ArrowForward, 
  ArrowBack,
  CheckCircle,
  CloudUpload,
  Domain,
  AddBusiness,
  AccountTree
} from '@mui/icons-material';
import { businessTypes } from './data';

interface BusinessSetupWizardProps {
  open: boolean;
  onClose: () => void;
  onComplete: (data: BusinessSetupData) => void;
}

export interface BusinessSetupData {
  setupType: 'existing' | 'new' | 'subsidiary';
  businessName: string;
  businessType: string;
  sector: string;
  description: string;
  country: string;
  city: string;
  address: string;
  registrationNumber?: string;
  taxId?: string;
  logo?: File;
}

const initialData: BusinessSetupData = {
  setupType: 'existing',
  businessName: '',
  businessType: '',
  sector: '',
  description: '',
  country: 'Côte d\'Ivoire',
  city: '',
  address: '',
};

const steps = ['Type d\'inscription', 'Informations', 'Localisation', 'Confirmation'];

const setupTypes = [
  { 
    value: 'existing', 
    label: 'Entreprise existante', 
    description: 'Ouvrir un compte pour mon entreprise déjà créée',
    icon: <Domain />,
    color: '#3385F0'
  },
  { 
    value: 'new', 
    label: 'Nouvelle entreprise', 
    description: 'Créer une nouvelle entreprise clé en main avec accompagnement',
    icon: <AddBusiness />,
    color: '#099F69'
  },
  { 
    value: 'subsidiary', 
    label: 'Ajouter une filiale', 
    description: 'Ajouter une filiale à mon compte existant',
    icon: <AccountTree />,
    color: '#A641FA'
  },
];

const sectors = [
  'Commerce & Distribution',
  'Services aux entreprises',
  'Technologie & IT',
  'Industrie & Production',
  'BTP & Construction',
  'Agriculture & Agroalimentaire',
  'Santé & Pharmacie',
  'Éducation & Formation',
  'Transport & Logistique',
  'Hôtellerie & Restauration',
  'Finance & Assurance',
  'Immobilier',
  'Autre',
];

const countries = [
  'Côte d\'Ivoire',
  'Sénégal',
  'Cameroun',
  'Burkina Faso',
  'Mali',
  'Bénin',
  'Togo',
  'Niger',
  'Guinée',
  'Gabon',
  'Congo',
  'RDC',
  'France',
  'Autre',
];

export function BusinessSetupWizard({ open, onClose, onComplete }: BusinessSetupWizardProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<BusinessSetupData>(initialData);

  const handleChange = (field: keyof BusinessSetupData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleComplete = () => {
    onComplete(formData);
    setFormData(initialData);
    setActiveStep(0);
    onClose();
  };

  const handleClose = () => {
    setFormData(initialData);
    setActiveStep(0);
    onClose();
  };

  const isStepValid = () => {
    switch (activeStep) {
      case 0:
        return !!formData.setupType;
      case 1:
        return formData.businessName && formData.businessType && formData.sector;
      case 2:
        return formData.country && formData.city;
      default:
        return true;
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Comment souhaitez-vous commencer ?
            </Typography>
            <RadioGroup
              value={formData.setupType}
              onChange={(e) => setFormData({ ...formData, setupType: e.target.value as any })}
            >
              {setupTypes.map((type) => (
                <Paper
                  key={type.value}
                  sx={{
                    p: 2,
                    mb: 1.5,
                    cursor: 'pointer',
                    border: '2px solid',
                    borderColor: formData.setupType === type.value ? type.color : 'divider',
                    bgcolor: formData.setupType === type.value ? alpha(type.color, 0.05) : 'background.paper',
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: type.color,
                    }
                  }}
                  onClick={() => setFormData({ ...formData, setupType: type.value as any })}
                >
                  <FormControlLabel
                    value={type.value}
                    control={<Radio sx={{ display: 'none' }} />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: alpha(type.color, 0.1), color: type.color }}>
                          {type.icon}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={600}>
                            {type.label}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {type.description}
                          </Typography>
                        </Box>
                        {formData.setupType === type.value && (
                          <CheckCircle sx={{ ml: 'auto', color: type.color }} />
                        )}
                      </Box>
                    }
                    sx={{ m: 0, width: '100%' }}
                  />
                </Paper>
              ))}
            </RadioGroup>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Informations sur votre entreprise
            </Typography>
            
            <TextField
              label="Nom de l'entreprise"
              value={formData.businessName}
              onChange={handleChange('businessName')}
              required
              fullWidth
            />

            <TextField
              select
              label="Type d'entreprise"
              value={formData.businessType}
              onChange={handleChange('businessType')}
              required
              fullWidth
            >
              {businessTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  <Box>
                    <Typography variant="body2" fontWeight={500}>{type.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{type.description}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Secteur d'activité"
              value={formData.sector}
              onChange={handleChange('sector')}
              required
              fullWidth
            >
              {sectors.map((sector) => (
                <MenuItem key={sector} value={sector}>{sector}</MenuItem>
              ))}
            </TextField>

            <TextField
              label="Description de l'activité"
              value={formData.description}
              onChange={handleChange('description')}
              multiline
              rows={3}
              fullWidth
              placeholder="Décrivez brièvement votre activité principale..."
            />

            {formData.setupType === 'existing' && (
              <>
                <TextField
                  label="Numéro RCCM (optionnel)"
                  value={formData.registrationNumber || ''}
                  onChange={handleChange('registrationNumber')}
                  fullWidth
                />
                <TextField
                  label="Numéro d'identification fiscale (optionnel)"
                  value={formData.taxId || ''}
                  onChange={handleChange('taxId')}
                  fullWidth
                />
              </>
            )}
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Localisation de votre entreprise
            </Typography>

            <TextField
              select
              label="Pays"
              value={formData.country}
              onChange={handleChange('country')}
              required
              fullWidth
            >
              {countries.map((country) => (
                <MenuItem key={country} value={country}>{country}</MenuItem>
              ))}
            </TextField>

            <TextField
              label="Ville"
              value={formData.city}
              onChange={handleChange('city')}
              required
              fullWidth
            />

            <TextField
              label="Adresse complète"
              value={formData.address}
              onChange={handleChange('address')}
              multiline
              rows={2}
              fullWidth
            />

            {/* Logo upload placeholder */}
            <Box 
              sx={{ 
                p: 3, 
                border: '2px dashed',
                borderColor: 'divider',
                borderRadius: 2,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: alpha('#3385F0', 0.02),
                }
              }}
            >
              <CloudUpload sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Cliquez pour télécharger votre logo
              </Typography>
              <Typography variant="caption" color="text.secondary">
                PNG, JPG jusqu'à 5MB
              </Typography>
            </Box>
          </Box>
        );

      case 3:
        const selectedType = businessTypes.find(t => t.value === formData.businessType);
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Paper sx={{ p: 3, bgcolor: alpha('#099F69', 0.05), border: '1px solid', borderColor: alpha('#099F69', 0.2) }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ bgcolor: '#099F69', width: 48, height: 48 }}>
                  <CheckCircle />
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight={600}>
                    Prêt à démarrer !
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Vérifiez les informations avant de confirmer
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gap: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Entreprise</Typography>
                  <Typography variant="body2" fontWeight={600}>{formData.businessName}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Type</Typography>
                  <Typography variant="body2" fontWeight={600}>{selectedType?.label}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Secteur</Typography>
                  <Typography variant="body2" fontWeight={600}>{formData.sector}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Localisation</Typography>
                  <Typography variant="body2" fontWeight={600}>{formData.city}, {formData.country}</Typography>
                </Box>
              </Box>
            </Paper>

            {selectedType && (
              <Box>
                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                  Postes minimaux recommandés pour une {selectedType.label}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedType.minEmployees.map((role) => (
                    <Chip key={role} label={role} size="small" variant="outlined" />
                  ))}
                </Box>
              </Box>
            )}

            <Typography variant="caption" color="text.secondary">
              Après confirmation, vous serez guidé pour configurer votre entreprise étape par étape.
              L'IA NYAMORO vous accompagnera tout au long du processus.
            </Typography>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#3385F0' }}>
            <Business />
          </Avatar>
          <Typography variant="h6" fontWeight={600}>
            {formData.setupType === 'new' ? 'Créer une entreprise' : 
             formData.setupType === 'subsidiary' ? 'Ajouter une filiale' : 
             'Inscrire mon entreprise'}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <Box sx={{ px: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <DialogContent dividers sx={{ minHeight: 350 }}>
        {renderStepContent()}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button 
          onClick={handleBack} 
          disabled={activeStep === 0}
          startIcon={<ArrowBack />}
        >
          Retour
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button onClick={handleClose} color="inherit">
          Annuler
        </Button>
        {activeStep === steps.length - 1 ? (
          <Button 
            variant="contained" 
            onClick={handleComplete}
            startIcon={<CheckCircle />}
            color="success"
          >
            Confirmer l'inscription
          </Button>
        ) : (
          <Button 
            variant="contained" 
            onClick={handleNext}
            disabled={!isStepValid()}
            endIcon={<ArrowForward />}
          >
            Suivant
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
