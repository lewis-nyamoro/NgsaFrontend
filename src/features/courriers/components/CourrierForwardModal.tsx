'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
} from '@mui/material';
import { Forward } from '@mui/icons-material';
import { BaseModal } from '@/components/common/modals/BaseModal';
import { ButtonLoader } from '@/components/common/loaders';
import { Courrier } from '@/features/courriers/types';

interface CourrierForwardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { destination: string; comment?: string; attachments?: File[] }) => void;
  courrier: Courrier | null;
}

export function CourrierForwardModal({
  open,
  onClose,
  onSubmit,
  courrier,
}: CourrierForwardModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      const formData = new FormData(e.currentTarget);
      const destination = formData.get('destination') as string;
      const comment = formData.get('comment') as string;
      
      if (!destination || destination.trim().length === 0) {
        setError('Le service destinataire est requis');
        setIsSubmitting(false);
        return;
      }
      
      await onSubmit({ destination, comment: comment || undefined });
    } catch (err) {
      setError(
        err instanceof Error 
          ? err.message 
          : 'Une erreur est survenue lors du transfert'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!courrier) return null;

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Transférer le courrier"
      titleIcon={<Forward />}
      maxWidth="md"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Courrier: <strong>{courrier.reference || courrier.id}</strong> - {courrier.objet || courrier.subject}
        </Alert>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Service destinataire */}
            <TextField
              fullWidth
              select
              label="Service destinataire"
              name="destination"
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

            {/* Commentaire */}
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Commentaire pour le destinataire"
              name="comment"
              placeholder="Ajoutez un commentaire pour le destinataire..."
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

            {/* Informations du courrier original */}
            <Box sx={{ 
              p: 2, 
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'grey.50',
              mb: 2
            }}>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Courrier original
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}>
                  <strong>Expéditeur:</strong> {courrier.sender}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}>
                  <strong>Objet:</strong> {courrier.objet || courrier.subject}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}>
                  <strong>Date:</strong> {courrier.date || courrier.dateCreation}
                </Typography>
              </Box>
            </Box>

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
                Vous pouvez joindre des documents supplémentaires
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
                loadingText="Transfert en cours..."
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Transférer
              </ButtonLoader>
            </Box>
          </Box>
        </form>
      </Box>
    </BaseModal>
  );
}
