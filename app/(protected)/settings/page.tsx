'use client';

import { Box, Typography, Card, CardContent } from '@mui/material';

export default function SettingsPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>⚙️ Configurations</Typography>
      <Card>
        <CardContent>
          <Typography>Paramètres de l'application (placeholder)</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
