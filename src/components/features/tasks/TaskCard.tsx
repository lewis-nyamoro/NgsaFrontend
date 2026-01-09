'use client';

import { Box, Paper, Typography, Avatar, Chip, IconButton, LinearProgress, Stack } from '@mui/material';
import { MoreVert, DragIndicator, Schedule } from '@mui/icons-material';
import { Task } from './types';

interface TaskCardProps {
  task: Task;
  onView: (task: Task) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, task: Task) => void;
}

const getPriorityColor = (priority: Task['priority']) => {
  const colors = {
    low: { color: '#099F69', bg: '#E6F5F0' },
    medium: { color: '#3385F0', bg: '#EAF3FD' },
    high: { color: '#F68D2A', bg: '#FEEFE1' },
    urgent: { color: '#D02241', bg: '#F9E2E6' },
  };
  return colors[priority];
};

export function TaskCard({ task, onView, onMenuOpen }: TaskCardProps) {
  const priorityStyle = getPriorityColor(task.priority);

  return (
    <Paper
      onClick={() => onView(task)}
      sx={{
        p: 2,
        mb: 1.5,
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          transform: 'translateY(-1px)',
        },
        '&:last-child': { mb: 0 },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
        <DragIndicator sx={{ fontSize: 18, color: 'grey.400', mt: 0.25 }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
            {task.title}
          </Typography>
          {task.tags && (
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {task.tags.map((tag) => (
                <Chip key={tag} label={tag} size="small" sx={{ fontSize: '0.65rem', height: 20 }} />
              ))}
            </Stack>
          )}
        </Box>
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onMenuOpen(e, task); }}>
          <MoreVert fontSize="small" />
        </IconButton>
      </Box>

      {task.progress !== undefined && (
        <Box sx={{ mb: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">Progression</Typography>
            <Typography variant="caption" fontWeight={600}>{task.progress}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={task.progress}
            sx={{ height: 4, borderRadius: 2, bgcolor: 'grey.200' }}
          />
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {task.assignee && (
            <Avatar sx={{ width: 24, height: 24, fontSize: '0.7rem', bgcolor: 'primary.main' }}>
              {task.assignee.name.split(' ').map(n => n[0]).join('')}
            </Avatar>
          )}
          {task.dueDate && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Schedule sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">{task.dueDate}</Typography>
            </Box>
          )}
        </Box>
        <Chip
          label={task.priority === 'urgent' ? 'Urgent' : task.priority === 'high' ? 'Haute' : task.priority === 'medium' ? 'Moyenne' : 'Basse'}
          size="small"
          sx={{
            bgcolor: priorityStyle.bg,
            color: priorityStyle.color,
            fontWeight: 500,
            fontSize: '0.6rem',
            height: 20,
          }}
        />
      </Box>
    </Paper>
  );
}
