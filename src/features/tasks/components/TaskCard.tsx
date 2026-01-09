/**
 * @fileoverview Task Card Component
 * Display task with status, priority and progress
 */

'use client';

import { Box, Typography, Chip, IconButton, Avatar, LinearProgress, Stack } from '@mui/material';
import { MoreVert, Flag, Schedule, Person } from '@mui/icons-material';
import { Task, priorityConfig, statusConfig } from '../types';

// ============================================
// TYPES
// ============================================

export interface TaskCardProps {
  task: Task;
  onView?: (task: Task) => void;
  onMenuOpen?: (event: React.MouseEvent<HTMLElement>, task: Task) => void;
  variant?: 'default' | 'compact' | 'kanban';
}

// ============================================
// COMPONENT
// ============================================

export function TaskCard({ task, onView, onMenuOpen, variant = 'default' }: TaskCardProps) {
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];

  if (variant === 'compact') {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          p: 1.5,
          borderRadius: 1,
          bgcolor: 'grey.50',
          cursor: onView ? 'pointer' : 'default',
          '&:hover': { bgcolor: 'grey.100' },
        }}
        onClick={() => onView?.(task)}
      >
        <Box
          sx={{
            width: 4,
            height: 32,
            borderRadius: 2,
            bgcolor: priority.text,
          }}
        />
        <Box flex={1}>
          <Typography variant="body2" fontWeight={500}>
            {task.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {task.dueDate}
          </Typography>
        </Box>
        {task.assignee && (
          <Avatar sx={{ width: 24, height: 24, fontSize: '0.7rem' }}>
            {task.assignee.name.charAt(0)}
          </Avatar>
        )}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        cursor: onView ? 'pointer' : 'default',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: 2,
          borderColor: 'primary.light',
        },
      }}
      onClick={() => onView?.(task)}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Flag sx={{ fontSize: 16, color: priority.text }} />
          <Chip
            size="small"
            label={priority.label}
            sx={{
              height: 20,
              fontSize: '0.65rem',
              bgcolor: priority.bg,
              color: priority.text,
              fontWeight: 600,
            }}
          />
        </Box>
        {onMenuOpen && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onMenuOpen(e, task);
            }}
          >
            <MoreVert fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* Title */}
      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
        {task.title}
      </Typography>

      {/* Description */}
      {task.description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} noWrap>
          {task.description}
        </Typography>
      )}

      {/* Progress */}
      {task.progress !== undefined && task.status !== 'todo' && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Progression
            </Typography>
            <Typography variant="caption" fontWeight={600}>
              {task.progress}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={task.progress}
            sx={{
              height: 4,
              borderRadius: 2,
              bgcolor: 'grey.200',
              '& .MuiLinearProgress-bar': {
                borderRadius: 2,
                bgcolor: task.progress === 100 ? 'success.main' : 'primary.main',
              },
            }}
          />
        </Box>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <Stack direction="row" spacing={0.5} sx={{ mb: 2 }} flexWrap="wrap">
          {task.tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              variant="outlined"
              sx={{ height: 20, fontSize: '0.65rem' }}
            />
          ))}
        </Stack>
      )}

      {/* Footer */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {task.dueDate && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Schedule sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {task.dueDate}
              </Typography>
            </Box>
          )}
        </Box>
        {task.assignee && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              src={task.assignee.avatar}
              sx={{ width: 24, height: 24, fontSize: '0.7rem', bgcolor: 'primary.main' }}
            >
              {task.assignee.name.charAt(0)}
            </Avatar>
            <Typography variant="caption" color="text.secondary">
              {task.assignee.name}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
