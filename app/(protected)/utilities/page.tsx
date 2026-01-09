'use client';

import { Box, Typography, Card, CardContent } from '@mui/material';

export default function UtilitiesPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>🛠️ Utilitaires</Typography>
      <Card>
        <CardContent>
          <Typography>Monitoring & Déploiement (placeholder)</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
