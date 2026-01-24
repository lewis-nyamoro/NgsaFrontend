'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Link,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Divider,
  alpha,
  Avatar,
} from '@mui/material';
import { 
  Visibility, 
  VisibilityOff, 
  Lock, 
  Person, 
  Email, 
  Phone, 
  Business,
  ArrowForward,
  ArrowBack,
  CheckCircle,
  Domain,
  AddBusiness,
  AccountTree,
} from '@mui/icons-material';

const steps = ['Type d\'inscription', 'Informations personnelles', 'Entreprise', 'Confirmation'];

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
    description: 'Créer une nouvelle entreprise clé en main',
    icon: <AddBusiness />,
    color: '#099F69'
  },
  { 
    value: 'subsidiary', 
    label: 'Ajouter une filiale', 
    description: 'Ajouter une filiale à un compte existant',
    icon: <AccountTree />,
    color: '#A641FA'
  },
];

const businessTypes = [
  { value: 'sarl', label: 'SARL - Société à Responsabilité Limitée' },
  { value: 'sa', label: 'SA - Société Anonyme' },
  { value: 'sas', label: 'SAS - Société par Actions Simplifiée' },
  { value: 'ei', label: 'EI - Entreprise Individuelle' },
  { value: 'auto', label: 'Auto-entrepreneur / Micro-entreprise' },
  { value: 'association', label: 'Association à but non lucratif' },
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

export default function RegisterPage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    setupType: 'existing',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    businessType: '',
    country: 'Côte d\'Ivoire',
    city: '',
    registrationNumber: '',
    taxId: '',
  });

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleNext = () => {
    setError('');
    
    // Validation par étape
    if (activeStep === 0 && !formData.setupType) {
      setError('Veuillez sélectionner un type d\'inscription');
      return;
    }
    
    if (activeStep === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
        setError('Veuillez remplir tous les champs obligatoires');
        return;
      }
      if (!formData.password || formData.password.length < 8) {
        setError('Le mot de passe doit contenir au moins 8 caractères');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Adresse email invalide');
        return;
      }
    }
    
    if (activeStep === 2) {
      if (!formData.businessName || !formData.businessType || !formData.country || !formData.city) {
        setError('Veuillez remplir tous les champs obligatoires');
        return;
      }
    }
    
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!acceptTerms) {
      setError('Vous devez accepter les conditions d\'utilisation');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // TODO: Appel API d'inscription
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Redirection vers le dashboard après inscription
      router.push('/my-business');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue lors de l\'inscription';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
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
            {setupTypes.map((type) => (
              <Paper
                key={type.value}
                sx={{
                  p: 2.5,
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor: formData.setupType === type.value ? type.color : 'divider',
                  bgcolor: formData.setupType === type.value ? alpha(type.color, 0.05) : 'background.paper',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: type.color,
                    transform: 'translateY(-2px)',
                    boxShadow: 2,
                  }
                }}
                onClick={() => setFormData({ ...formData, setupType: type.value })}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: alpha(type.color, 0.1), color: type.color, width: 48, height: 48 }}>
                    {type.icon}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {type.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {type.description}
                    </Typography>
                  </Box>
                  {formData.setupType === type.value && (
                    <CheckCircle sx={{ color: type.color }} />
                  )}
                </Box>
              </Paper>
            ))}
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Vos informations personnelles
            </Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
              <TextField
                label="Prénom"
                value={formData.firstName}
                onChange={handleChange('firstName')}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Nom"
                value={formData.lastName}
                onChange={handleChange('lastName')}
                required
                fullWidth
              />
            </Box>

            <TextField
              label="Email professionnel"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Téléphone"
              value={formData.phone}
              onChange={handleChange('phone')}
              required
              fullWidth
              placeholder="+225 XX XX XX XX XX"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <Divider sx={{ my: 1 }} />

            <TextField
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange('password')}
              required
              fullWidth
              helperText="Minimum 8 caractères"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirmer le mot de passe"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        );

      case 2:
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
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Business color="action" />
                  </InputAdornment>
                ),
              }}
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
                  {type.label}
                </MenuItem>
              ))}
            </TextField>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
              <TextField
                select
                label="Pays"
                value={formData.country}
                onChange={handleChange('country')}
                required
                fullWidth
              >
                {countries.map((country) => (
                  <MenuItem key={country} value={country}>
                    {country}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Ville"
                value={formData.city}
                onChange={handleChange('city')}
                required
                fullWidth
              />
            </Box>

            {formData.setupType === 'existing' && (
              <>
                <Divider sx={{ my: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Informations légales (optionnel)
                  </Typography>
                </Divider>

                <TextField
                  label="Numéro RCCM"
                  value={formData.registrationNumber}
                  onChange={handleChange('registrationNumber')}
                  fullWidth
                  placeholder="CI-ABJ-2024-B-XXXXX"
                />

                <TextField
                  label="Numéro d'identification fiscale"
                  value={formData.taxId}
                  onChange={handleChange('taxId')}
                  fullWidth
                />
              </>
            )}
          </Box>
        );

      case 3:
        const selectedType = setupTypes.find(t => t.value === formData.setupType);
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Paper sx={{ p: 3, bgcolor: alpha('#099F69', 0.05), border: '1px solid', borderColor: alpha('#099F69', 0.2) }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ bgcolor: '#099F69', width: 56, height: 56 }}>
                  <CheckCircle sx={{ fontSize: 32 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Prêt à démarrer !
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Vérifiez vos informations avant de confirmer
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gap: 2 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Contact
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formData.firstName} {formData.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formData.email} • {formData.phone}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Entreprise
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formData.businessName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {businessTypes.find(t => t.value === formData.businessType)?.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formData.city}, {formData.country}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Type d'inscription
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Avatar sx={{ bgcolor: alpha(selectedType?.color || '#3385F0', 0.1), color: selectedType?.color, width: 32, height: 32 }}>
                      {selectedType?.icon}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>
                      {selectedType?.label}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Paper>

            <FormControlLabel
              control={
                <Checkbox 
                  checked={acceptTerms} 
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  J'accepte les{' '}
                  <Link href="/terms" target="_blank" underline="hover">
                    conditions d'utilisation
                  </Link>
                  {' '}et la{' '}
                  <Link href="/privacy" target="_blank" underline="hover">
                    politique de confidentialité
                  </Link>
                </Typography>
              }
            />

            <Alert severity="info" sx={{ mt: 1 }}>
              Après confirmation, vous recevrez un email de vérification et serez guidé pour configurer votre entreprise.
            </Alert>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'grey.100',
        p: 2,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 700,
          borderRadius: 2,
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight={700} color="primary">
            NYAMORO
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Plateforme de gestion autonome par IA
          </Typography>
        </Box>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ minHeight: 400 }}>
          {renderStepContent()}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            onClick={handleBack}
            disabled={activeStep === 0 || isLoading}
            startIcon={<ArrowBack />}
          >
            Retour
          </Button>

          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={isLoading || !acceptTerms}
              startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <CheckCircle />}
              color="success"
              size="large"
            >
              {isLoading ? 'Inscription...' : 'Confirmer l\'inscription'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={<ArrowForward />}
              size="large"
            >
              Suivant
            </Button>
          )}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="body2" textAlign="center" color="text.secondary">
          Vous avez déjà un compte ?{' '}
          <Link href="/login" underline="hover">
            Se connecter
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
