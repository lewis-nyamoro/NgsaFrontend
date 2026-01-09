'use client';

import { Box, Typography, Avatar, Chip, Button, Divider, LinearProgress, Stack } from '@mui/material';
import { Schedule, Person, Flag, Edit, CheckCircle } from '@mui/icons-material';
import { BaseModal } from '../../common/modals/BaseModal';
import { Task } from './types';

interface TaskViewModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  onEdit?: (task: Task) => void;
  onMarkDone?: (task: Task) => void;
}

const getPriorityColor = (priority: Task['priority']) => {
  const colors = {
    low: { color: '#099F69', bg: '#E6F5F0', label: 'Basse' },
    medium: { color: '#3385F0', bg: '#EAF3FD', label: 'Moyenne' },
    high: { color: '#F68D2A', bg: '#FEEFE1', label: 'Haute' },
    urgent: { color: '#D02241', bg: '#F9E2E6', label: 'Urgente' },
  };
  return colors[priority];
};

const getStatusConfig = (status: Task['status']) => {
  const config = {
    todo: { label: 'À faire', color: '#77878F', bg: '#F4F7F9' },
    in_progress: { label: 'En cours', color: '#3385F0', bg: '#EAF3FD' },
    review: { label: 'En revue', color: '#F68D2A', bg: '#FEEFE1' },
    done: { label: 'Terminé', color: '#099F69', bg: '#E6F5F0' },
  };
  return config[status];
};

export function TaskViewModal({ open, onClose, task, onEdit, onMarkDone }: TaskViewModalProps) {
  if (!task) return null;

  const priorityStyle = getPriorityColor(task.priority);
  const statusStyle = getStatusConfig(task.status);

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={task.title}
      maxWidth="sm"
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Fermer</Button>
          <Button variant="outlined" startIcon={<Edit />} onClick={() => { onClose(); onEdit?.(task); }}>
            Modifier
          </Button>
          {task.status !== 'done' && (
            <Button variant="contained" startIcon={<CheckCircle />} onClick={() => { onMarkDone?.(task); onClose(); }}>
              Marquer terminé
            </Button>
          )}
        </>
      }
    >
      {/* Status & Priority */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <Chip label={statusStyle.label} size="small" sx={{ bgcolor: statusStyle.bg, color: statusStyle.color, fontWeight: 500 }} />
        <Chip label={priorityStyle.label} size="small" sx={{ bgcolor: priorityStyle.bg, color: priorityStyle.color, fontWeight: 500 }} />
      </Box>

      {/* Info Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
        {task.assignee && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#EAF3FD', width: 40, height: 40 }}>
              <Person sx={{ color: '#3385F0' }} />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Assigné à</Typography>
              <Typography variant="body2" fontWeight={500}>{task.assignee.name}</Typography>
            </Box>
          </Box>
        )}
        {task.dueDate && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#FEEFE1', width: 40, height: 40 }}>
              <Schedule sx={{ color: '#F68D2A' }} />
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">Échéance</Typography>
              <Typography variant="body2" fontWeight={500}>{task.dueDate}</Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* Progress */}
      {task.progress !== undefined && (
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" fontWeight={500}>Progression</Typography>
            <Typography variant="body2" fontWeight={600}>{task.progress}%</Typography>
          </Box>
          <LinearProgress variant="determinate" value={task.progress} sx={{ height: 8, borderRadius: 4 }} />
        </Box>
      )}

      {/* Description */}
      {task.description && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Description</Typography>
          <Typography variant="body2" color="text.secondary">{task.description}</Typography>
        </>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Tags</Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {task.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" />
            ))}
          </Stack>
        </>
      )}
    </BaseModal>
  );
}
