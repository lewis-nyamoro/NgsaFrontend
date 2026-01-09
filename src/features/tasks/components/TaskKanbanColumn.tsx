/**
 * @fileoverview Task Kanban Column Component
 * Column for kanban board view
 */

'use client';

import { Box, Typography, Paper, Chip, Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import { Task, TaskStatus, statusConfig } from '../types';
import { TaskCard } from './TaskCard';

// ============================================
// TYPES
// ============================================

export interface TaskKanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onTaskView?: (task: Task) => void;
  onTaskMenuOpen?: (event: React.MouseEvent<HTMLElement>, task: Task) => void;
  onAddTask?: (status: TaskStatus) => void;
}

// ============================================
// COMPONENT
// ============================================

export function TaskKanbanColumn({
  status,
  tasks,
  onTaskView,
  onTaskMenuOpen,
  onAddTask,
}: TaskKanbanColumnProps) {
  const config = statusConfig[status];
  const filteredTasks = tasks.filter((t) => t.status === status);

  return (
    <Paper
      sx={{
        flex: 1,
        minWidth: 280,
        maxWidth: 350,
        bgcolor: 'grey.50',
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'calc(100vh - 300px)',
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: config.color,
            }}
          />
          <Typography variant="subtitle2" fontWeight={600}>
            {config.label}
          </Typography>
          <Chip
            label={filteredTasks.length}
            size="small"
            sx={{ height: 20, fontSize: '0.7rem' }}
          />
        </Box>
        {onAddTask && (
          <Button
            size="small"
            startIcon={<Add />}
            onClick={() => onAddTask(status)}
            sx={{ minWidth: 'auto', px: 1 }}
          >
            Ajouter
          </Button>
        )}
      </Box>

      {/* Tasks */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onView={onTaskView}
            onMenuOpen={onTaskMenuOpen}
            variant="kanban"
          />
        ))}
        
        {filteredTasks.length === 0 && (
          <Box
            sx={{
              p: 3,
              textAlign: 'center',
              color: 'text.secondary',
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="body2">
              Aucune tâche
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
}
