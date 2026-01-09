'use client';

import { Box, Typography, Card, CardContent } from '@mui/material';

export default function RoadmapsPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>🗺️ Feuilles de Route</Typography>
      <Card>
        <CardContent>
          <Typography>Import/Edition, Gantt, Suivi (placeholder)</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
