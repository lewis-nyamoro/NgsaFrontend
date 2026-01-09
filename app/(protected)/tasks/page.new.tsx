'use client';

/**
 * REFACTORED TASKS PAGE
 * Reduced from ~820 lines to ~180 lines
 */

import { useState } from 'react';
import { Box, Paper, Typography, Avatar, Stack } from '@mui/material';
import { Add, Assignment, PlayArrow, RateReview, CheckCircle, Visibility, Edit, Delete, AssignmentTurnedIn } from '@mui/icons-material';

// Hooks
import { useModal } from '@/hooks/useModal';
import { useSnackbar } from '@/hooks/useSnackbar';
import { useCrud } from '@/hooks/useCrud';

// Common Components
import { PageContainer } from '@/components/common/layout/PageContainer';
import { PageHeader } from '@/components/common/layout/PageHeader';
import { ContentGrid } from '@/components/common/layout/ContentGrid';
import { StatCard } from '@/components/common/cards/StatCard';
import { AppSnackbar } from '@/components/common/feedback/AppSnackbar';
import { ConfirmModal } from '@/components/common/modals/ConfirmModal';
import { ActionMenu, ActionMenuItem } from '@/components/common/menus/ActionMenu';

// Feature Components
import { KanbanColumn } from '@/components/features/tasks/KanbanColumn';
import { TaskViewModal } from '@/components/features/tasks/TaskViewModal';
import { TaskFormModal } from '@/components/features/tasks/TaskFormModal';
import { Task, TaskFormData, initialTaskForm } from '@/components/features/tasks/types';
import { tasksData, columns } from '@/components/features/tasks/data';

export default function TasksPage() {
  // State
  const [formData, setFormData] = useState<TaskFormData>(initialTaskForm);

  // CRUD
  const { items: tasks, add, update, remove } = useCrud<Task>(tasksData);

  // Modals
  const viewModal = useModal<Task>();
  const createModal = useModal();
  const editModal = useModal<Task>();
  const deleteModal = useModal<Task>();

  // Menu
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuTask, setMenuTask] = useState<Task | null>(null);

  // Snackbar
  const snackbar = useSnackbar();

  // Stats
  const stats = [
    { label: 'À faire', value: tasks.filter(t => t.status === 'todo').length, icon: <Assignment />, color: '#77878F', bgColor: '#F4F7F9' },
    { label: 'En cours', value: tasks.filter(t => t.status === 'in_progress').length, icon: <PlayArrow />, color: '#3385F0', bgColor: '#EAF3FD' },
    { label: 'En revue', value: tasks.filter(t => t.status === 'review').length, icon: <RateReview />, color: '#F68D2A', bgColor: '#FEEFE1' },
    { label: 'Terminées', value: tasks.filter(t => t.status === 'done').length, icon: <CheckCircle />, color: '#099F69', bgColor: '#E6F5F0' },
  ];

  // Handlers
  const handleCreate = () => {
    const newTask: Task = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      status: formData.status,
      priority: formData.priority,
      assignee: formData.assignee ? { name: formData.assignee } : undefined,
      dueDate: formData.dueDate,
    };
    add(newTask);
    createModal.close();
    setFormData(initialTaskForm);
    snackbar.showSuccess('Tâche créée avec succès');
  };

  const handleChangeStatus = (status: Task['status']) => {
    if (menuTask) {
      update(menuTask.id, { status });
      snackbar.showSuccess(`Statut modifié`);
    }
    setMenuAnchor(null);
  };

  const handleMarkDone = (task: Task) => {
    update(task.id, { status: 'done' });
    snackbar.showSuccess('Tâche terminée');
  };

  const handleDelete = () => {
    if (deleteModal.data) {
      remove(deleteModal.data.id);
      deleteModal.close();
      snackbar.showInfo('Tâche supprimée');
    }
  };

  // Menu items
  const menuItems: ActionMenuItem[] = [
    { id: 'view', label: 'Voir détails', icon: <Visibility fontSize="small" />, onClick: () => { if (menuTask) viewModal.open(menuTask); setMenuAnchor(null); } },
    { id: 'edit', label: 'Modifier', icon: <Edit fontSize="small" />, onClick: () => { if (menuTask) editModal.open(menuTask); setMenuAnchor(null); }, dividerAfter: true },
    { id: 'todo', label: 'À faire', icon: <Assignment fontSize="small" />, onClick: () => handleChangeStatus('todo') },
    { id: 'in_progress', label: 'En cours', icon: <PlayArrow fontSize="small" />, onClick: () => handleChangeStatus('in_progress') },
    { id: 'review', label: 'En revue', icon: <RateReview fontSize="small" />, onClick: () => handleChangeStatus('review') },
    { id: 'done', label: 'Terminé', icon: <AssignmentTurnedIn fontSize="small" />, onClick: () => handleChangeStatus('done'), dividerAfter: true },
    { id: 'delete', label: 'Supprimer', icon: <Delete fontSize="small" />, color: 'error.main', onClick: () => { if (menuTask) deleteModal.open(menuTask); setMenuAnchor(null); } },
  ];

  // Sidebar - Urgent tasks
  const urgentTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').slice(0, 3);
  
  const sidebar = (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Tâches urgentes</Typography>
      <Stack spacing={2}>
        {urgentTasks.map((task) => (
          <Box
            key={task.id}
            onClick={() => viewModal.open(task)}
            sx={{ display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
          >
            <Avatar sx={{ width: 36, height: 36, bgcolor: '#F9E2E6' }}>
              <Assignment sx={{ color: '#D02241', fontSize: 18 }} />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" fontWeight={500} noWrap>{task.title}</Typography>
              <Typography variant="caption" color="text.secondary">
                {task.assignee?.name} • {task.dueDate}
              </Typography>
            </Box>
          </Box>
        ))}
        {urgentTasks.length === 0 && (
          <Typography variant="body2" color="text.secondary">Aucune tâche urgente</Typography>
        )}
      </Stack>
    </Paper>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Gestion des Tâches"
        subtitle="Tableau Kanban et suivi des activités"
        actions={[{ label: 'Nouvelle tâche', icon: <Add />, onClick: () => createModal.open() }]}
      />

      {/* Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </Box>

      {/* Main Content */}
      <ContentGrid sidebar={sidebar} sidebarWidth={300}>
        {/* Kanban Board */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
          {columns.map((col) => (
            <KanbanColumn
              key={col.status}
              title={col.title}
              status={col.status}
              tasks={tasks}
              count={tasks.filter(t => t.status === col.status).length}
              color={col.color}
              onView={(t) => viewModal.open(t)}
              onMenuOpen={(e, t) => { setMenuAnchor(e.currentTarget); setMenuTask(t); }}
              onAddTask={() => { setFormData({ ...initialTaskForm, status: col.status as Task['status'] }); createModal.open(); }}
            />
          ))}
        </Box>
      </ContentGrid>

      {/* Modals */}
      <TaskViewModal
        open={viewModal.isOpen}
        onClose={viewModal.close}
        task={viewModal.data}
        onEdit={(t) => editModal.open(t)}
        onMarkDone={handleMarkDone}
      />

      <TaskFormModal
        open={createModal.isOpen}
        onClose={createModal.close}
        onSubmit={handleCreate}
        formData={formData}
        onFormChange={setFormData}
      />

      <TaskFormModal
        open={editModal.isOpen}
        onClose={editModal.close}
        onSubmit={() => { editModal.close(); snackbar.showSuccess('Tâche modifiée'); }}
        formData={editModal.data ? { title: editModal.data.title, description: editModal.data.description || '', status: editModal.data.status, priority: editModal.data.priority, assignee: editModal.data.assignee?.name || '', dueDate: editModal.data.dueDate || '' } : initialTaskForm}
        onFormChange={setFormData}
        isEdit
      />

      <ConfirmModal
        open={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la tâche "${deleteModal.data?.title}" ?`}
        variant="danger"
        confirmText="Supprimer"
      />

      {/* Menu & Snackbar */}
      <ActionMenu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} items={menuItems} />
      <AppSnackbar state={snackbar.state} onClose={snackbar.close} />
    </PageContainer>
  );
}
