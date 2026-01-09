'use client';

import { Box, Paper, Typography, IconButton, Badge } from '@mui/material';
import { Add } from '@mui/icons-material';
import { Task } from './types';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  title: string;
  status: string;
  tasks: Task[];
  count: number;
  color: string;
  onView: (task: Task) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, task: Task) => void;
  onAddTask: () => void;
}

export function KanbanColumn({
  title,
  status,
  tasks,
  count,
  color,
  onView,
  onMenuOpen,
  onAddTask,
}: KanbanColumnProps) {
  const columnTasks = tasks.filter(t => t.status === status);

  return (
    <Paper
      sx={{
        bgcolor: 'grey.50',
        p: 2,
        minHeight: 400,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
          <Typography variant="subtitle2" fontWeight={600}>{title}</Typography>
          <Badge
            badgeContent={count}
            sx={{
              '& .MuiBadge-badge': {
                bgcolor: 'grey.200',
                color: 'text.secondary',
                fontSize: '0.7rem',
                height: 18,
                minWidth: 18,
              },
            }}
          />
        </Box>
        <IconButton size="small" onClick={onAddTask}>
          <Add fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {columnTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onView={onView}
            onMenuOpen={onMenuOpen}
          />
        ))}
      </Box>
    </Paper>
  );
}
