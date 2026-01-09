'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
} from '@mui/material';
import { Reply } from '@mui/icons-material';
import { BaseModal } from '@/components/common/modals/BaseModal';
import { ButtonLoader } from '@/components/common/loaders';
import { Courrier } from '@/features/courriers/types';

interface CourrierReplyModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { content: string; attachments?: File[] }) => void;
  courrier: Courrier | null;
}

export function CourrierReplyModal({
  open,
  onClose,
  onSubmit,
  courrier,
}: CourrierReplyModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      const formData = new FormData(e.currentTarget);
      const content = formData.get('content') as string;
      
      if (!content || content.trim().length === 0) {
        setError('Le contenu de la réponse est requis');
        setIsSubmitting(false);
        return;
      }
      
      await onSubmit({ content });
    } catch (err) {
      setError(
        err instanceof Error 
          ? err.message 
          : 'Une erreur est survenue lors de l\'envoi'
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
      title="Répondre au courrier"
      titleIcon={<Reply />}
      maxWidth="md"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity="info" sx={{ mb: 2 }}>
          En réponse à: <strong>{courrier.reference || courrier.id}</strong>
        </Alert>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Destinataire (lecture seule) */}
            <TextField
              fullWidth
              label="Destinataire"
              value={courrier.sender}
              InputProps={{ readOnly: true }}
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

            {/* Objet (lecture seule) */}
            <TextField
              fullWidth
              label="Objet"
              value={`RE: ${courrier.objet || courrier.subject}`}
              InputProps={{ readOnly: true }}
              sx={{ 
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />

            {/* Message de réponse */}
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Votre réponse"
              name="content"
              placeholder="Rédigez votre réponse..."
              required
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
                Vous pouvez sélectionner plusieurs fichiers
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
                loadingText="Envoi en cours..."
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Envoyer la réponse
              </ButtonLoader>
            </Box>
          </Box>
        </form>
      </Box>
    </BaseModal>
  );
}
