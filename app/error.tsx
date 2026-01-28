'use client';

import { useEffect } from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { ErrorOutline, Refresh, Home } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  const router = useRouter();

  useEffect(() => {
    console.error('[Error Page]', error);
  }, [error]);

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          py: 4,
        }}
      >
        {/* Icône d'erreur */}
        <Box
          sx={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 4,
            boxShadow: '0 20px 40px rgba(245, 87, 108, 0.3)',
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.05)' },
            },
          }}
        >
          <ErrorOutline sx={{ fontSize: 60, color: 'white' }} />
        </Box>

        {/* Titre */}
        <Typography
          variant="h4"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            mb: 2,
          }}
        >
          Une erreur est survenue
        </Typography>

        {/* Description */}
        <Typography
          variant="body1"
          sx={{
            color: 'text.secondary',
            maxWidth: 450,
            mb: 2,
          }}
        >
          Nous sommes désolés, quelque chose s&apos;est mal passé. 
          Veuillez réessayer ou retourner à l&apos;accueil.
        </Typography>

        {/* Message d'erreur technique (mode dev) */}
        {process.env.NODE_ENV === 'development' && error.message && (
          <Box
            sx={{
              bgcolor: 'error.light',
              color: 'error.contrastText',
              px: 3,
              py: 2,
              borderRadius: 2,
              mb: 4,
              maxWidth: '100%',
              overflow: 'auto',
            }}
          >
            <Typography variant="caption" component="pre" sx={{ fontFamily: 'monospace', m: 0 }}>
              {error.message}
            </Typography>
          </Box>
        )}

        {/* Digest (identifiant unique de l'erreur) */}
        {error.digest && (
          <Typography
            variant="caption"
            sx={{
              color: 'text.disabled',
              mb: 4,
              fontFamily: 'monospace',
            }}
          >
            Code erreur: {error.digest}
          </Typography>
        )}

        {/* Boutons d'action */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', mt: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={reset}
            sx={{
              borderColor: 'grey.300',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'grey.400',
                bgcolor: 'grey.50',
              },
            }}
          >
            Réessayer
          </Button>
          <Button
            variant="contained"
            startIcon={<Home />}
            onClick={() => router.push('/')}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
              },
            }}
          >
            Accueil
          </Button>
        </Box>

        {/* Footer */}
        <Typography
          variant="caption"
          sx={{
            color: 'text.disabled',
            mt: 6,
          }}
        >
          Si le problème persiste, contactez le support technique.
        </Typography>
      </Box>
    </Container>
  );
}
