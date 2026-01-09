'use client';

import { Card, CardContent, Chip, Typography, Box, LinearProgress } from '@mui/material';
import { Schedule } from '@mui/icons-material';

export default function ProjectCard({ name, progress, status, dueDate }: {
  name: string;
  progress: number;
  status: string;
  dueDate: string;
}) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'En cours': return 'info';
      case 'Terminé': return 'success';
      case 'En retard': return 'error';
      default: return 'default';
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight="bold">{name}</Typography>
          <Chip label={status} size="small" color={getStatusColor(status)} />
        </Box>
        <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">Progression</Typography>
            <Typography variant="body2" fontWeight="bold">{progress}%</Typography>
          </Box>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
        </Box>
        <Typography variant="caption" color="text.secondary">
          <Schedule sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} /> Échéance: {dueDate}
        </Typography>
      </CardContent>
    </Card>
  );
}
