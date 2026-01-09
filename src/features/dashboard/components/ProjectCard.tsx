/**
 * @fileoverview Project Card Component
 * Display project progress with status
 */

'use client';

import { Box, Typography, Chip, LinearProgress } from '@mui/material';
import { Schedule, People } from '@mui/icons-material';

// ============================================
// TYPES
// ============================================

export type ProjectStatus = 'En cours' | 'Terminé' | 'En retard' | 'Planifié';

export interface ProjectData {
  id?: string | number;
  name: string;
  progress: number;
  status: ProjectStatus;
  dueDate: string;
  team: number;
  onClick?: () => void;
}

export interface ProjectCardProps {
  project: ProjectData;
}

// ============================================
// HELPERS
// ============================================

const statusColors: Record<ProjectStatus, { bg: string; text: string }> = {
  'En cours': { bg: 'info.light', text: 'info.dark' },
  'Terminé': { bg: 'success.light', text: 'success.dark' },
  'En retard': { bg: 'error.light', text: 'error.dark' },
  'Planifié': { bg: 'grey.200', text: 'grey.700' },
};

// ============================================
// COMPONENT
// ============================================

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: 'grey.50',
        mb: 2,
        cursor: project.onClick ? 'pointer' : 'default',
        '&:last-child': { mb: 0 },
        '&:hover': { bgcolor: 'grey.100' },
        transition: 'background-color 0.2s',
      }}
      onClick={project.onClick}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="subtitle2" fontWeight={600}>
          {project.name}
        </Typography>
        <Chip
          size="small"
          label={project.status}
          sx={{
            bgcolor: statusColors[project.status]?.bg || 'grey.200',
            color: statusColors[project.status]?.text || 'grey.700',
            fontWeight: 500,
            fontSize: '0.7rem',
          }}
        />
      </Box>

      <Box sx={{ mb: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Progression
          </Typography>
          <Typography variant="caption" fontWeight={600}>
            {project.progress}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={project.progress}
          sx={{
            height: 6,
            borderRadius: 3,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: 3,
              bgcolor: project.progress === 100 ? 'success.main' : 'primary.main',
            },
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Schedule sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">
            {project.dueDate}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <People sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">
            {project.team}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
