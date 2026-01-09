'use client';

import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Button,
  LinearProgress,
  Stack,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Divider,
  ListItemIcon,
  ListItemText,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Add,
  Search,
  FilterList,
  MoreVert,
  CheckCircle,
  Schedule,
  Flag,
  Person,
  CalendarToday,
  ArrowForward,
  PlayArrow,
  Pause,
  DragIndicator,
  Close,
  Delete,
  Edit,
  Visibility,
  AssignmentTurnedIn,
  RateReview,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

// Types
interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: { name: string; avatar?: string };
  dueDate?: string;
  progress?: number;
  tags?: string[];
}

// Données de démonstration
const tasksData: Task[] = [
  { id: 1, title: 'Finaliser rapport Q4', status: 'in_progress', priority: 'high', assignee: { name: 'Marie L.' }, dueDate: '15 Déc', progress: 75, tags: ['Finance'] },
  { id: 2, title: 'Réunion client Acme', status: 'todo', priority: 'urgent', assignee: { name: 'Jean D.' }, dueDate: '12 Déc', tags: ['Meeting'] },
  { id: 3, title: 'Mise à jour documentation', status: 'review', priority: 'medium', assignee: { name: 'Sophie M.' }, dueDate: '18 Déc', progress: 100, tags: ['Tech'] },
  { id: 4, title: 'Audit sécurité serveurs', status: 'done', priority: 'high', assignee: { name: 'Paul R.' }, dueDate: '10 Déc', progress: 100, tags: ['IT', 'Sécurité'] },
  { id: 5, title: 'Formation équipe vente', status: 'todo', priority: 'low', assignee: { name: 'Claire B.' }, dueDate: '20 Déc', tags: ['RH'] },
  { id: 6, title: 'Validation budget marketing', status: 'in_progress', priority: 'medium', assignee: { name: 'Marc T.' }, dueDate: '16 Déc', progress: 40, tags: ['Finance', 'Marketing'] },
];

const statsData = [
  { name: 'À faire', value: 12, color: '#77878F' },
  { name: 'En cours', value: 8, color: '#3385F0' },
  { name: 'En revue', value: 4, color: '#F68D2A' },
  { name: 'Terminées', value: 24, color: '#099F69' },
];

const weeklyData = [
  { day: 'Lun', completed: 5, created: 3 },
  { day: 'Mar', completed: 8, created: 6 },
  { day: 'Mer', completed: 4, created: 7 },
  { day: 'Jeu', completed: 6, created: 4 },
  { day: 'Ven', completed: 9, created: 5 },
];

// Composants
function TaskCard({ task, onView, onMenuOpen }: { task: Task; onView: (task: Task) => void; onMenuOpen: (event: React.MouseEvent<HTMLElement>, task: Task) => void }) {
  const priorityColors = {
    low: { bg: '#E6F5F0', text: '#099F69' },
    medium: { bg: '#EAF3FD', text: '#3385F0' },
    high: { bg: '#FEEFE1', text: '#F68D2A' },
    urgent: { bg: '#F9E2E6', text: '#D02241' },
  };

  const priorityLabels = {
    low: 'Basse',
    medium: 'Moyenne',
    high: 'Haute',
    urgent: 'Urgente',
  };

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

      {task.progress !== undefined && task.progress < 100 && (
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
              <CalendarToday sx={{ fontSize: 12, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">{task.dueDate}</Typography>
            </Box>
          )}
        </Box>
        <Chip
          size="small"
          label={priorityLabels[task.priority]}
          sx={{
            bgcolor: priorityColors[task.priority].bg,
            color: priorityColors[task.priority].text,
            fontWeight: 500,
            fontSize: '0.65rem',
            height: 20,
          }}
        />
      </Box>
    </Paper>
  );
}

function KanbanColumn({ title, status, tasks, count, color, onView, onMenuOpen, onAddTask }: { 
  title: string; 
  status: string; 
  tasks: Task[]; 
  count: number; 
  color: string;
  onView: (task: Task) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, task: Task) => void;
  onAddTask: () => void;
}) {
  return (
    <Box sx={{ flex: 1, minWidth: 280 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
          <Typography variant="subtitle2" fontWeight={600}>{title}</Typography>
          <Chip label={count} size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
        </Box>
        <IconButton size="small" onClick={onAddTask}>
          <Add fontSize="small" />
        </IconButton>
      </Box>
      <Box
        sx={{
          bgcolor: 'grey.50',
          borderRadius: 2,
          p: 1.5,
          minHeight: 400,
        }}
      >
        {tasks.filter(t => t.status === status).map((task) => (
          <TaskCard key={task.id} task={task} onView={onView} onMenuOpen={onMenuOpen} />
        ))}
      </Box>
    </Box>
  );
}

const assigneesOptions = ['Marie L.', 'Jean D.', 'Sophie M.', 'Paul R.', 'Claire B.', 'Marc T.'];
const tagsOptions = ['Finance', 'IT', 'RH', 'Marketing', 'Meeting', 'Sécurité', 'Tech'];

export default function TasksPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState(tasksData);
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuTask, setMenuTask] = useState<Task | null>(null);
  
  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });
  
  // Form state
  const [newTask, setNewTask] = useState({
    title: '', description: '', priority: 'medium' as Task['priority'], assignee: '', dueDate: '', tags: [] as string[]
  });

  // Handlers
  const handleViewTask = (task: Task) => {
    setSelectedTask(task);
    setViewModalOpen(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, task: Task) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setMenuTask(task);
  };

  const handleCreateTask = () => {
    if (newTask.title) {
      const nouvelle: Task = {
        id: tasks.length + 1,
        title: newTask.title,
        description: newTask.description,
        status: 'todo',
        priority: newTask.priority,
        assignee: newTask.assignee ? { name: newTask.assignee } : undefined,
        dueDate: newTask.dueDate,
        tags: newTask.tags.length > 0 ? newTask.tags : undefined,
        progress: 0,
      };
      setTasks([...tasks, nouvelle]);
      setCreateModalOpen(false);
      setNewTask({ title: '', description: '', priority: 'medium', assignee: '', dueDate: '', tags: [] });
      setSnackbar({ open: true, message: 'Tâche créée avec succès', severity: 'success' });
    }
  };

  const handleChangeStatus = (task: Task, newStatus: Task['status']) => {
    const progress = newStatus === 'done' ? 100 : newStatus === 'review' ? 90 : newStatus === 'in_progress' ? 50 : 0;
    setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus, progress } : t));
    setSnackbar({ open: true, message: `Tâche déplacée vers "${newStatus}"`, severity: 'success' });
    setAnchorEl(null);
  };

  const handleDelete = () => {
    if (menuTask) {
      setTasks(tasks.filter(t => t.id !== menuTask.id));
      setDeleteModalOpen(false);
      setSnackbar({ open: true, message: 'Tâche supprimée', severity: 'info' });
    }
  };

  const columns = [
    { title: 'À faire', status: 'todo', color: '#77878F' },
    { title: 'En cours', status: 'in_progress', color: '#3385F0' },
    { title: 'En revue', status: 'review', color: '#F68D2A' },
    { title: 'Terminées', status: 'done', color: '#099F69' },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Gestion des Tâches
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Organisez et suivez vos tâches en temps réel
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            size="small"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ width: 200 }}
          />
          <Button variant="outlined" startIcon={<FilterList />} size="small" onClick={() => setFilterModalOpen(true)}>
            Filtrer
          </Button>
          <Button variant="contained" startIcon={<Add />} size="small" onClick={() => setCreateModalOpen(true)}>
            Nouvelle tâche
          </Button>
        </Box>
      </Box>

      {/* Stats rapides */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {statsData.map((stat) => (
          <Paper key={stat.name} sx={{ p: 2.5, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight={600} sx={{ color: stat.color }}>
              {stat.value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {stat.name}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Contenu principal */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' },
          gap: 3,
        }}
      >
        {/* Kanban Board */}
        <Paper sx={{ p: 3, overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Tableau Kanban
            </Typography>
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ minHeight: 36 }}>
              <Tab label="Board" sx={{ minHeight: 36, py: 0 }} />
              <Tab label="Liste" sx={{ minHeight: 36, py: 0 }} />
            </Tabs>
          </Box>

          <Box
            sx={{
              display: 'flex',
              gap: 2,
              overflowX: 'auto',
              pb: 2,
              '&::-webkit-scrollbar': { height: 6 },
              '&::-webkit-scrollbar-thumb': { bgcolor: 'grey.300', borderRadius: 3 },
            }}
          >
            {columns.map((col) => (
              <KanbanColumn
                key={col.status}
                title={col.title}
                status={col.status}
                tasks={tasks}
                count={tasks.filter(t => t.status === col.status).length}
                color={col.color}
                onView={handleViewTask}
                onMenuOpen={handleMenuOpen}
                onAddTask={() => setCreateModalOpen(true)}
              />
            ))}
          </Box>
        </Paper>

        {/* Sidebar Stats */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Répartition */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Répartition
            </Typography>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={statsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Stack spacing={1}>
              {statsData.map((item) => (
                <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                    <Typography variant="body2">{item.name}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>{item.value}</Typography>
                </Box>
              ))}
            </Stack>
          </Paper>

          {/* Activité hebdomadaire */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Activité de la semaine
            </Typography>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" fontSize={11} stroke="#77878F" />
                <YAxis fontSize={11} stroke="#77878F" />
                <Tooltip />
                <Bar dataKey="completed" fill="#099F69" radius={[4, 4, 0, 0]} name="Terminées" />
                <Bar dataKey="created" fill="#3385F0" radius={[4, 4, 0, 0]} name="Créées" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>

          {/* Tâches urgentes */}
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Urgentes
              </Typography>
              <Chip label="2" size="small" color="error" sx={{ height: 20 }} />
            </Box>
            {tasks.filter(t => t.priority === 'urgent').slice(0, 3).map((task) => (
              <Box
                key={task.id}
                sx={{
                  p: 1.5,
                  bgcolor: 'error.light',
                  borderRadius: 1,
                  mb: 1,
                  '&:last-child': { mb: 0 },
                }}
              >
                <Typography variant="body2" fontWeight={500} sx={{ color: 'error.dark' }}>
                  {task.title}
                </Typography>
                <Typography variant="caption" sx={{ color: 'error.dark', opacity: 0.8 }}>
                  Échéance: {task.dueDate}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Box>
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        PaperProps={{ sx: { minWidth: 180 } }}
      >
        <MenuItem onClick={() => { if (menuTask) handleViewTask(menuTask); setAnchorEl(null); }}>
          <ListItemIcon><Visibility fontSize="small" /></ListItemIcon>
          <ListItemText>Voir détails</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setSelectedTask(menuTask); setEditModalOpen(true); setAnchorEl(null); }}>
          <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
          <ListItemText>Modifier</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => menuTask && handleChangeStatus(menuTask, 'todo')}>
          <ListItemIcon><Schedule fontSize="small" /></ListItemIcon>
          <ListItemText>À faire</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => menuTask && handleChangeStatus(menuTask, 'in_progress')}>
          <ListItemIcon><PlayArrow fontSize="small" color="primary" /></ListItemIcon>
          <ListItemText>En cours</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => menuTask && handleChangeStatus(menuTask, 'review')}>
          <ListItemIcon><RateReview fontSize="small" color="warning" /></ListItemIcon>
          <ListItemText>En revue</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => menuTask && handleChangeStatus(menuTask, 'done')}>
          <ListItemIcon><CheckCircle fontSize="small" color="success" /></ListItemIcon>
          <ListItemText>Terminée</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => { setDeleteModalOpen(true); setAnchorEl(null); }} sx={{ color: 'error.main' }}>
          <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
          <ListItemText>Supprimer</ListItemText>
        </MenuItem>
      </Menu>

      {/* View Modal */}
      <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>{selectedTask?.title}</Typography>
          <IconButton onClick={() => setViewModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#EAF3FD' }}>
                    <Flag sx={{ color: '#3385F0' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Priorité</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedTask.priority}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#FEEFE1' }}>
                    <CalendarToday sx={{ color: '#F68D2A' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Échéance</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedTask.dueDate || 'Non définie'}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#F2E4FE' }}>
                    <Person sx={{ color: '#A641FA' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Assigné à</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedTask.assignee?.name || 'Non assigné'}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#E6F5F0' }}>
                    <AssignmentTurnedIn sx={{ color: '#099F69' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Progression</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedTask.progress || 0}%</Typography>
                  </Box>
                </Box>
              </Box>

              {selectedTask.progress !== undefined && (
                <Box sx={{ mb: 3 }}>
                  <LinearProgress
                    variant="determinate"
                    value={selectedTask.progress}
                    sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200' }}
                  />
                </Box>
              )}

              {selectedTask.description && (
                <>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Description</Typography>
                  <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">{selectedTask.description}</Typography>
                  </Paper>
                </>
              )}

              {selectedTask.tags && (
                <Stack direction="row" spacing={1}>
                  {selectedTask.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" />
                  ))}
                </Stack>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => { setViewModalOpen(false); setEditModalOpen(true); }}>
            Modifier
          </Button>
          <Button variant="contained" startIcon={<CheckCircle />} onClick={() => { if (selectedTask) handleChangeStatus(selectedTask, 'done'); setViewModalOpen(false); }}>
            Marquer terminée
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={createModalOpen} onClose={() => setCreateModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Nouvelle tâche</Typography>
          <IconButton onClick={() => setCreateModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Titre"
              fullWidth
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              required
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Priorité</InputLabel>
              <Select
                value={newTask.priority}
                label="Priorité"
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Task['priority'] })}
              >
                <MenuItem value="low">Basse</MenuItem>
                <MenuItem value="medium">Moyenne</MenuItem>
                <MenuItem value="high">Haute</MenuItem>
                <MenuItem value="urgent">Urgente</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Assigné à</InputLabel>
              <Select
                value={newTask.assignee}
                label="Assigné à"
                onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
              >
                <MenuItem value="">Non assigné</MenuItem>
                {assigneesOptions.map((name) => (
                  <MenuItem key={name} value={name}>{name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Échéance"
              fullWidth
              value={newTask.dueDate}
              onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              placeholder="ex: 20 Déc"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCreateModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleCreateTask} disabled={!newTask.title}>
            Créer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Modifier la tâche</Typography>
          <IconButton onClick={() => setEditModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="Titre" fullWidth defaultValue={selectedTask?.title} />
            <TextField label="Description" fullWidth multiline rows={3} defaultValue={selectedTask?.description} />
            <FormControl fullWidth>
              <InputLabel>Priorité</InputLabel>
              <Select label="Priorité" defaultValue={selectedTask?.priority}>
                <MenuItem value="low">Basse</MenuItem>
                <MenuItem value="medium">Moyenne</MenuItem>
                <MenuItem value="high">Haute</MenuItem>
                <MenuItem value="urgent">Urgente</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Statut</InputLabel>
              <Select label="Statut" defaultValue={selectedTask?.status}>
                <MenuItem value="todo">À faire</MenuItem>
                <MenuItem value="in_progress">En cours</MenuItem>
                <MenuItem value="review">En revue</MenuItem>
                <MenuItem value="done">Terminée</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Assigné à</InputLabel>
              <Select label="Assigné à" defaultValue={selectedTask?.assignee?.name || ''}>
                <MenuItem value="">Non assigné</MenuItem>
                {assigneesOptions.map((name) => (
                  <MenuItem key={name} value={name}>{name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Échéance" fullWidth defaultValue={selectedTask?.dueDate} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={() => { setEditModalOpen(false); setSnackbar({ open: true, message: 'Tâche modifiée', severity: 'success' }); }}>
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>Confirmer la suppression</Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Êtes-vous sûr de vouloir supprimer la tâche <strong>{menuTask?.title}</strong> ?
            Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteModalOpen(false)}>Annuler</Button>
          <Button variant="contained" color="error" startIcon={<Delete />} onClick={handleDelete}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Filter Modal */}
      <Dialog open={filterModalOpen} onClose={() => setFilterModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Filtrer les tâches</Typography>
          <IconButton onClick={() => setFilterModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Statut</InputLabel>
              <Select label="Statut" defaultValue="">
                <MenuItem value="">Tous</MenuItem>
                <MenuItem value="todo">À faire</MenuItem>
                <MenuItem value="in_progress">En cours</MenuItem>
                <MenuItem value="review">En revue</MenuItem>
                <MenuItem value="done">Terminées</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Priorité</InputLabel>
              <Select label="Priorité" defaultValue="">
                <MenuItem value="">Toutes</MenuItem>
                <MenuItem value="low">Basse</MenuItem>
                <MenuItem value="medium">Moyenne</MenuItem>
                <MenuItem value="high">Haute</MenuItem>
                <MenuItem value="urgent">Urgente</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Assigné à</InputLabel>
              <Select label="Assigné à" defaultValue="">
                <MenuItem value="">Tous</MenuItem>
                {assigneesOptions.map((name) => (
                  <MenuItem key={name} value={name}>{name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setFilterModalOpen(false)}>Réinitialiser</Button>
          <Button variant="contained" onClick={() => setFilterModalOpen(false)}>
            Appliquer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
