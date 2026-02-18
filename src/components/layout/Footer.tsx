'use client';

import { Box, Container, Typography, Link, useTheme, alpha } from '@mui/material';
import { config } from '@/lib/config';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        py: { xs: 1.5, sm: 2, md: 3 },
        px: { xs: 1.5, sm: 2 },
        mt: 'auto',
        backgroundColor: alpha(theme.palette.background.paper, 0.8),
        borderTop: '1px solid',
        borderColor: 'divider',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'center', sm: 'center' },
            gap: { xs: 1, sm: 2 },
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' } }}
          >
            © {currentYear} {config.appName}
          </Typography>
          
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1.5, sm: 2, md: 3 },
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <Link
              href="/legal/terms"
              color="text.secondary"
              underline="hover"
              sx={{
                fontSize: { xs: '0.65rem', sm: '0.75rem', md: '0.875rem' },
                display: { xs: 'none', sm: 'inline' },
              }}
            >
              Conditions
            </Link>
            <Link
              href="/legal/privacy"
              color="text.secondary"
              underline="hover"
              sx={{
                fontSize: { xs: '0.65rem', sm: '0.75rem', md: '0.875rem' },
                display: { xs: 'none', sm: 'inline' },
              }}
            >
              Confidentialité
            </Link>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem', md: '0.875rem' } }}
            >
              v{config.appVersion}
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
