'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { BaseModal } from '@/components/common/modals/BaseModal';
import { ButtonLoader } from '@/components/common/loaders';
import { Courrier, CourrierFormData } from '@/features/courriers/types';

interface CourrierCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CourrierFormData & { type: 'entrant' | 'sortant' }) => void;
  type: 'entrant' | 'sortant';
  formData: CourrierFormData;
  onFormChange: (data: CourrierFormData) => void;
}

export function CourrierCreateModal({
  open,
  onClose,
  onSubmit,
  type,
  formData,
  onFormChange,
}: CourrierCreateModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      // Validation basique
      if (!formData.objet || formData.objet.trim().length === 0) {
        setError('L\'objet du courrier est requis');
        setIsSubmitting(false);
        return;
      }
      
      if (!formData.contenu || formData.contenu.trim().length === 0) {
        setError('Le contenu du courrier est requis');
        setIsSubmitting(false);
        return;
      }
      
      if (!formData.service || formData.service.trim().length === 0) {
        setError('Le service est requis');
        setIsSubmitting(false);
        return;
      }
      
      await onSubmit({ ...formData, type });
    } catch (err) {
      setError(
        err instanceof Error 
          ? err.message 
          : 'Une erreur est survenue lors de la création'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFieldChange = (field: keyof CourrierFormData, value: string) => {
    onFormChange({ ...formData, [field]: value });
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={`Créer un courrier ${type === 'entrant' ? 'entrant' : 'sortant'}`}
      titleIcon={<Add />}
      maxWidth="md"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Type: <strong>{type === 'entrant' ? 'Courrier Entrant' : 'Courrier Sortant'}</strong>
        </Alert>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Type de courrier (lecture seule) */}
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Type de courrier</FormLabel>
              <RadioGroup
                value={type}
                row
                sx={{ flexDirection: { xs: 'column', sm: 'row' } }}
              >
                <FormControlLabel 
                  value="entrant" 
                  control={<Radio />} 
                  label="Entrant" 
                  disabled 
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                />
                <FormControlLabel 
                  value="sortant" 
                  control={<Radio />} 
                  label="Sortant" 
                  disabled 
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                />
              </RadioGroup>
            </FormControl>

            {/* Objet */}
            <TextField
              fullWidth
              label="Objet"
              value={formData.objet}
              onChange={(e) => handleFieldChange('objet', e.target.value)}
              required
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

            {/* Expéditeur / Destinataire selon le type */}
            {type === 'entrant' ? (
              <TextField
                fullWidth
                label="Expéditeur"
                value={formData.expediteur}
                onChange={(e) => handleFieldChange('expediteur', e.target.value)}
                required
                placeholder="Nom de l'expéditeur"
                sx={{ 
                  '& .MuiInputBase-input': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            ) : (
              <TextField
                fullWidth
                label="Destinataire"
                value={formData.destinataire}
                onChange={(e) => handleFieldChange('destinataire', e.target.value)}
                required
                placeholder="Nom du destinataire"
                sx={{ 
                  '& .MuiInputBase-input': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            )}

            {/* Service */}
            <TextField
              fullWidth
              select
              label="Service"
              value={formData.service}
              onChange={(e) => handleFieldChange('service', e.target.value)}
              required
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
              SelectProps={{
                native: true,
              }}
            >
              <option value="">Sélectionner un service</option>
              <option value="direction">Direction Générale</option>
              <option value="rh">Ressources Humaines</option>
              <option value="finance">Finance et Comptabilité</option>
              <option value="commercial">Service Commercial</option>
              <option value="technique">Service Technique</option>
              <option value="juridique">Service Juridique</option>
              <option value="logistique">Logistique et Approvisionnement</option>
            </TextField>

            {/* Priorité */}
            <TextField
              fullWidth
              select
              label="Priorité"
              value={formData.priorite}
              onChange={(e) => handleFieldChange('priorite', e.target.value as 'normale' | 'urgente')}
              required
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
              SelectProps={{
                native: true,
              }}
            >
              <option value="normale">Normale</option>
              <option value="urgente">Urgente</option>
            </TextField>

            {/* Contenu */}
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Contenu du courrier"
              value={formData.contenu}
              onChange={(e) => handleFieldChange('contenu', e.target.value)}
              required
              placeholder="Rédigez le contenu du courrier..."
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

            {/* Pièces jointes */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: 1 }}>
              <Button 
                variant="outlined" 
                component="label"
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Ajouter des pièces jointes
                <input type="file" multiple hidden />
              </Button>
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}
              >
                Vous pouvez joindre plusieurs fichiers (PDF, Word, Excel, etc.)
              </Typography>
            </Box>

            {/* Actions */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2, 
              justifyContent: { xs: 'stretch', sm: 'flex-end' },
              mt: 2
            }}>
              <Button 
                variant="outlined" 
                onClick={onClose}
                disabled={isSubmitting}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Annuler
              </Button>
              <ButtonLoader
                type="submit" 
                variant="contained"
                loading={isSubmitting}
                loadingText="Création en cours..."
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Créer le courrier
              </ButtonLoader>
            </Box>
          </Box>
        </form>
      </Box>
    </BaseModal>
  );
}
