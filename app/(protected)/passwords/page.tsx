'use client';

import { Box, Typography, Card, CardContent } from '@mui/material';

export default function PasswordsPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>🔑 Mots de Passe</Typography>
      <Card>
        <CardContent>
          <Typography>Vault sécurisé (placeholder)</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
