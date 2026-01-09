'use client';

import { Box, Container, Typography, Link } from '@mui/material';
import { config } from '@/lib/config';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: (theme) =>
          theme.palette.mode === 'light'
            ? theme.palette.grey[200]
            : theme.palette.grey[800],
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © {currentYear} {config.appName}. Tous droits réservés.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link href="/legal/terms" color="text.secondary" underline="hover">
              Conditions d'utilisation
            </Link>
            <Link href="/legal/privacy" color="text.secondary" underline="hover">
              Politique de confidentialité
            </Link>
            <Typography variant="body2" color="text.secondary">
              Version {config.appVersion}
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
