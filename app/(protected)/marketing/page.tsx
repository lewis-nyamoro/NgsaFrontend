'use client';

import { Box, Typography, Card, CardContent } from '@mui/material';

export default function MarketingPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>📣 Marketing</Typography>
      <Card>
        <CardContent>
          <Typography>CRM & Campagnes (placeholder)</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
