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
  Chip,
  alpha
} from '@mui/material';
import { Close, PersonAdd, Send, WhatsApp, Email } from '@mui/icons-material';
import { defaultEmployeeRoles } from './data';

interface EmployeeInviteModalProps {
  open: boolean;
  onClose: () => void;
  onInvite: (data: EmployeeInviteData) => void;
}

export interface EmployeeInviteData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  whatsapp: string;
  role: string;
  department: string;
  createEmail: boolean;
}

const initialData: EmployeeInviteData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  whatsapp: '',
  role: '',
  department: '',
  createEmail: false,
};

export function EmployeeInviteModal({ open, onClose, onInvite }: EmployeeInviteModalProps) {
  const [formData, setFormData] = useState<EmployeeInviteData>(initialData);
  const [step, setStep] = useState(1);

  const handleChange = (field: keyof EmployeeInviteData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedRole = defaultEmployeeRoles.find(r => r.role === e.target.value);
    setFormData({ 
      ...formData, 
      role: e.target.value,
      department: selectedRole?.department || ''
    });
  };

  const handleSubmit = () => {
    onInvite(formData);
    setFormData(initialData);
    setStep(1);
    onClose();
  };

  const handleClose = () => {
    setFormData(initialData);
    setStep(1);
    onClose();
  };

  const isStep1Valid = formData.firstName && formData.lastName && formData.role;
  const isStep2Valid = formData.email && formData.phone;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#3385F0' }}>
            <PersonAdd />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={600}>Inviter un collaborateur</Typography>
            <Typography variant="caption" color="text.secondary">
              Étape {step} sur 2
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={handleClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {step === 1 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Informations de base du collaborateur
            </Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                label="Prénom"
                value={formData.firstName}
                onChange={handleChange('firstName')}
                required
                fullWidth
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
              select
              label="Rôle / Poste"
              value={formData.role}
              onChange={handleRoleChange}
              required
              fullWidth
            >
              {defaultEmployeeRoles.map((role) => (
                <MenuItem key={role.role} value={role.role}>
                  <Box>
                    <Typography variant="body2" fontWeight={500}>{role.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{role.department}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            {formData.department && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">Département:</Typography>
                <Chip label={formData.department} size="small" color="primary" variant="outlined" />
              </Box>
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Coordonnées pour l'envoi de l'invitation
            </Typography>

            <TextField
              label="Email professionnel"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              required
              fullWidth
              InputProps={{
                startAdornment: <Email sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
              helperText="L'invitation sera envoyée à cette adresse"
            />

            <TextField
              label="Téléphone"
              value={formData.phone}
              onChange={handleChange('phone')}
              required
              fullWidth
              placeholder="+225 07 00 00 00"
            />

            <TextField
              label="WhatsApp (optionnel)"
              value={formData.whatsapp}
              onChange={handleChange('whatsapp')}
              fullWidth
              placeholder="+225 07 00 00 00"
              InputProps={{
                startAdornment: <WhatsApp sx={{ mr: 1, color: '#25D366' }} />,
              }}
              helperText="Pour les notifications instantanées"
            />

            {/* Summary */}
            <Box 
              sx={{ 
                p: 2, 
                borderRadius: 2, 
                bgcolor: alpha('#3385F0', 0.08),
                border: '1px solid',
                borderColor: alpha('#3385F0', 0.2),
              }}
            >
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                Récapitulatif
              </Typography>
              <Typography variant="body2">
                <strong>{formData.firstName} {formData.lastName}</strong> sera invité en tant que{' '}
                <strong>{defaultEmployeeRoles.find(r => r.role === formData.role)?.label}</strong>{' '}
                dans le département <strong>{formData.department}</strong>.
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                Un email d'accès sera automatiquement envoyé avec les instructions de connexion.
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        {step === 2 && (
          <Button onClick={() => setStep(1)} color="inherit">
            Retour
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        <Button onClick={handleClose} color="inherit">
          Annuler
        </Button>
        {step === 1 ? (
          <Button 
            variant="contained" 
            onClick={() => setStep(2)}
            disabled={!isStep1Valid}
          >
            Suivant
          </Button>
        ) : (
          <Button 
            variant="contained" 
            onClick={handleSubmit}
            disabled={!isStep2Valid}
            startIcon={<Send />}
          >
            Envoyer l'invitation
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
