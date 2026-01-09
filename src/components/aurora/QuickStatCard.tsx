'use client';

import { Box, Typography } from '@mui/material';

export default function QuickStatCard({
  icon,
  value,
  label,
  bgColor,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  bgColor: string;
}) {
  return (
    <Box sx={{ p: 2, backgroundColor: bgColor, borderRadius: 2, textAlign: 'center' }}>
      <Box sx={{ mb: 1 }}>{icon}</Box>
      <Typography variant="h4" fontWeight="bold">
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
}
