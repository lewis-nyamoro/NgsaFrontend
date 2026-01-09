'use client';

import { useState } from 'react';
import { PageLoader, ButtonLoader } from '@/components/common/feedback';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Button,
  Stack,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Menu,
  ListItemIcon,
  ListItemText,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Search,
  FilterList,
  Add,
  MoreVert,
  People,
  PersonAdd,
  Work,
  Email,
  Phone,
  Edit,
  Visibility,
  Badge,
  Business,
  CalendarToday,
  Close,
  Delete,
  EventAvailable,
  FlightTakeoff,
  Block,
  CheckCircle,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Types
interface Employee {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  departement: string;
  email: string;
  telephone: string;
  dateEmbauche: string;
  statut: 'actif' | 'conge' | 'mission' | 'inactif';
  avatar?: string;
}

// Données de démonstration
const employeesData: Employee[] = [
  { id: 1, nom: 'Kouassi', prenom: 'Marie', poste: 'Directrice Financière', departement: 'Finance', email: 'marie.k@ngsa.com', telephone: '+225 07 00 00 01', dateEmbauche: '15 Jan 2020', statut: 'actif' },
  { id: 2, nom: 'Diallo', prenom: 'Jean', poste: 'Chef de Projet', departement: 'IT', email: 'jean.d@ngsa.com', telephone: '+225 07 00 00 02', dateEmbauche: '03 Mar 2021', statut: 'actif' },
  { id: 3, nom: 'Mensah', prenom: 'Sophie', poste: 'Responsable RH', departement: 'RH', email: 'sophie.m@ngsa.com', telephone: '+225 07 00 00 03', dateEmbauche: '22 Juin 2019', statut: 'conge' },
  { id: 4, nom: 'Bamba', prenom: 'Paul', poste: 'Développeur Senior', departement: 'IT', email: 'paul.b@ngsa.com', telephone: '+225 07 00 00 04', dateEmbauche: '10 Sep 2022', statut: 'actif' },
  { id: 5, nom: 'Traoré', prenom: 'Claire', poste: 'Commerciale', departement: 'Ventes', email: 'claire.t@ngsa.com', telephone: '+225 07 00 00 05', dateEmbauche: '05 Fév 2023', statut: 'mission' },
  { id: 6, nom: 'Koné', prenom: 'Marc', poste: 'Comptable', departement: 'Finance', email: 'marc.k@ngsa.com', telephone: '+225 07 00 00 06', dateEmbauche: '18 Nov 2021', statut: 'actif' },
];

const departementData = [
  { name: 'IT', value: 12, color: '#3385F0' },
  { name: 'Finance', value: 8, color: '#099F69' },
  { name: 'RH', value: 5, color: '#F68D2A' },
  { name: 'Ventes', value: 10, color: '#A641FA' },
  { name: 'Marketing', value: 6, color: '#0DA6D6' },
];

const statsData = [
  { label: 'Total Employés', value: 41, icon: <People />, color: '#3385F0', bgColor: '#EAF3FD' },
  { label: 'En activité', value: 35, icon: <Work />, color: '#099F69', bgColor: '#E6F5F0' },
  { label: 'En congé', value: 4, icon: <CalendarToday />, color: '#F68D2A', bgColor: '#FEEFE1' },
  { label: 'En mission', value: 2, icon: <Business />, color: '#A641FA', bgColor: '#F2E4FE' },
];

const departementsOptions = ['IT', 'Finance', 'RH', 'Ventes', 'Marketing', 'Logistique', 'Direction'];

export default function EmployeesPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState(employeesData);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuEmployee, setMenuEmployee] = useState<Employee | null>(null);
  
  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });
  
  // Form state
  const [newEmployee, setNewEmployee] = useState({
    nom: '', prenom: '', poste: '', departement: '', email: '', telephone: ''
  });

  // Handlers
  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setViewModalOpen(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, employee: Employee) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setMenuEmployee(employee);
  };

  const handleCreateEmployee = () => {
    if (newEmployee.nom && newEmployee.prenom) {
      const nouveau: Employee = {
        id: employees.length + 1,
        ...newEmployee,
        dateEmbauche: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
        statut: 'actif',
      };
      setEmployees([...employees, nouveau]);
      setCreateModalOpen(false);
      setNewEmployee({ nom: '', prenom: '', poste: '', departement: '', email: '', telephone: '' });
      setSnackbar({ open: true, message: 'Employé ajouté avec succès', severity: 'success' });
    }
  };

  const handleChangeStatus = (employee: Employee, newStatus: Employee['statut']) => {
    setEmployees(employees.map(e => e.id === employee.id ? { ...e, statut: newStatus } : e));
    setSnackbar({ open: true, message: `Statut modifié: ${newStatus}`, severity: 'success' });
    setAnchorEl(null);
  };

  const handleDelete = () => {
    if (menuEmployee) {
      setEmployees(employees.filter(e => e.id !== menuEmployee.id));
      setDeleteModalOpen(false);
      setSnackbar({ open: true, message: 'Employé supprimé', severity: 'info' });
    }
  };

  const getStatutChip = (statut: Employee['statut']) => {
    const config = {
      actif: { label: 'Actif', color: '#099F69', bg: '#E6F5F0' },
      conge: { label: 'En congé', color: '#F68D2A', bg: '#FEEFE1' },
      mission: { label: 'En mission', color: '#3385F0', bg: '#EAF3FD' },
      inactif: { label: 'Inactif', color: '#77878F', bg: '#F4F7F9' },
    };
    const { label, color, bg } = config[statut];
    return <Chip label={label} size="small" sx={{ bgcolor: bg, color, fontWeight: 500, fontSize: '0.7rem', height: 22 }} />;
  };

  const getInitials = (nom: string, prenom: string) => `${prenom[0]}${nom[0]}`;

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Annuaire des Employés
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Gestion des profils et informations du personnel
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<PersonAdd />} size="small" onClick={() => setCreateModalOpen(true)}>
          Nouvel employé
        </Button>
      </Box>

      {/* Stats */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {statsData.map((stat) => (
          <Paper key={stat.label} sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: stat.bgColor, color: stat.color }}>
                {stat.icon}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={600}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 300px' },
          gap: 3,
        }}
      >
        {/* Liste des employés */}
        <Paper sx={{ overflow: 'hidden' }}>
          {/* Toolbar */}
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  size="small"
                  placeholder="Rechercher un employé..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: 280 }}
                />
                <Button variant="outlined" startIcon={<FilterList />} size="small" onClick={() => setFilterModalOpen(true)}>
                  Filtrer
                </Button>
              </Box>
            </Box>
          </Box>

          {/* Tabs */}
          <Box sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
              <Tab label="Tous" />
              <Tab label="Actifs" />
              <Tab label="En congé" />
              <Tab label="En mission" />
            </Tabs>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Employé</TableCell>
                  <TableCell>Poste</TableCell>
                  <TableCell>Département</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.id} hover onClick={() => handleViewEmployee(employee)} sx={{ cursor: 'pointer' }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                          {getInitials(employee.nom, employee.prenom)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {employee.prenom} {employee.nom}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Depuis {employee.dateEmbauche}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {employee.poste}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={employee.departement} size="small" sx={{ height: 22, fontSize: '0.7rem' }} />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Email sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {employee.email}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Phone sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {employee.telephone}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{getStatutChip(employee.statut)}</TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <IconButton size="small" onClick={() => handleViewEmployee(employee)}>
                        <Visibility fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => { setSelectedEmployee(employee); setEditModalOpen(true); }}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={(e) => handleMenuOpen(e, employee)}>
                        <MoreVert fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Sidebar */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Répartition par département */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Par Département
            </Typography>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={departementData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {departementData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Stack spacing={1}>
              {departementData.map((item) => (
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

          {/* Anniversaires */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Anniversaires ce mois
            </Typography>
            <Stack spacing={2}>
              {[
                { nom: 'Marie Kouassi', date: '15 Déc', years: 4 },
                { nom: 'Paul Bamba', date: '22 Déc', years: 2 },
              ].map((item, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                    {item.nom.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {item.nom}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.date} • {item.years} ans
                    </Typography>
                  </Box>
                  <Chip label="🎂" size="small" sx={{ height: 24 }} />
                </Box>
              ))}
            </Stack>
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
        <MenuItem onClick={() => { if (menuEmployee) handleViewEmployee(menuEmployee); setAnchorEl(null); }}>
          <ListItemIcon><Visibility fontSize="small" /></ListItemIcon>
          <ListItemText>Voir profil</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setSelectedEmployee(menuEmployee); setEditModalOpen(true); setAnchorEl(null); }}>
          <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
          <ListItemText>Modifier</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => menuEmployee && handleChangeStatus(menuEmployee, 'actif')}>
          <ListItemIcon><CheckCircle fontSize="small" color="success" /></ListItemIcon>
          <ListItemText>Marquer actif</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => menuEmployee && handleChangeStatus(menuEmployee, 'conge')}>
          <ListItemIcon><EventAvailable fontSize="small" color="warning" /></ListItemIcon>
          <ListItemText>Mettre en congé</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => menuEmployee && handleChangeStatus(menuEmployee, 'mission')}>
          <ListItemIcon><FlightTakeoff fontSize="small" color="primary" /></ListItemIcon>
          <ListItemText>Envoyer en mission</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => menuEmployee && handleChangeStatus(menuEmployee, 'inactif')}>
          <ListItemIcon><Block fontSize="small" /></ListItemIcon>
          <ListItemText>Désactiver</ListItemText>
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
              {selectedEmployee && getInitials(selectedEmployee.nom, selectedEmployee.prenom)}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={600}>
                {selectedEmployee?.prenom} {selectedEmployee?.nom}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedEmployee?.poste}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setViewModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedEmployee && (
            <Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#EAF3FD' }}>
                    <Business sx={{ color: '#3385F0' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Département</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedEmployee.departement}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#FEEFE1' }}>
                    <CalendarToday sx={{ color: '#F68D2A' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Date d'embauche</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedEmployee.dateEmbauche}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#F2E4FE' }}>
                    <Email sx={{ color: '#A641FA' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Email</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedEmployee.email}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#E6F5F0' }}>
                    <Phone sx={{ color: '#099F69' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Téléphone</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedEmployee.telephone}</Typography>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', gap: 2 }}>
                {getStatutChip(selectedEmployee.statut)}
                <Chip label={selectedEmployee.departement} size="small" />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => { setViewModalOpen(false); setEditModalOpen(true); }}>
            Modifier
          </Button>
          <Button variant="contained" startIcon={<Email />}>
            Envoyer un email
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={createModalOpen} onClose={() => setCreateModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Nouvel employé</Typography>
          <IconButton onClick={() => setCreateModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
              <TextField
                label="Prénom"
                fullWidth
                value={newEmployee.prenom}
                onChange={(e) => setNewEmployee({ ...newEmployee, prenom: e.target.value })}
                required
              />
              <TextField
                label="Nom"
                fullWidth
                value={newEmployee.nom}
                onChange={(e) => setNewEmployee({ ...newEmployee, nom: e.target.value })}
                required
              />
            </Box>
            <TextField
              label="Poste"
              fullWidth
              value={newEmployee.poste}
              onChange={(e) => setNewEmployee({ ...newEmployee, poste: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Département</InputLabel>
              <Select
                value={newEmployee.departement}
                label="Département"
                onChange={(e) => setNewEmployee({ ...newEmployee, departement: e.target.value })}
              >
                {departementsOptions.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Email"
              fullWidth
              type="email"
              value={newEmployee.email}
              onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
            />
            <TextField
              label="Téléphone"
              fullWidth
              value={newEmployee.telephone}
              onChange={(e) => setNewEmployee({ ...newEmployee, telephone: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCreateModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleCreateEmployee} disabled={!newEmployee.nom || !newEmployee.prenom}>
            Ajouter
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Modifier l'employé</Typography>
          <IconButton onClick={() => setEditModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
              <TextField label="Prénom" fullWidth defaultValue={selectedEmployee?.prenom} />
              <TextField label="Nom" fullWidth defaultValue={selectedEmployee?.nom} />
            </Box>
            <TextField label="Poste" fullWidth defaultValue={selectedEmployee?.poste} />
            <FormControl fullWidth>
              <InputLabel>Département</InputLabel>
              <Select label="Département" defaultValue={selectedEmployee?.departement}>
                {departementsOptions.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Email" fullWidth type="email" defaultValue={selectedEmployee?.email} />
            <TextField label="Téléphone" fullWidth defaultValue={selectedEmployee?.telephone} />
            <FormControl fullWidth>
              <InputLabel>Statut</InputLabel>
              <Select label="Statut" defaultValue={selectedEmployee?.statut}>
                <MenuItem value="actif">Actif</MenuItem>
                <MenuItem value="conge">En congé</MenuItem>
                <MenuItem value="mission">En mission</MenuItem>
                <MenuItem value="inactif">Inactif</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={() => { setEditModalOpen(false); setSnackbar({ open: true, message: 'Employé modifié', severity: 'success' }); }}>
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
            Êtes-vous sûr de vouloir supprimer <strong>{menuEmployee?.prenom} {menuEmployee?.nom}</strong> ?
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
          <Typography variant="h6" fontWeight={600}>Filtrer les employés</Typography>
          <IconButton onClick={() => setFilterModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Département</InputLabel>
              <Select label="Département" defaultValue="">
                <MenuItem value="">Tous</MenuItem>
                {departementsOptions.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Statut</InputLabel>
              <Select label="Statut" defaultValue="">
                <MenuItem value="">Tous</MenuItem>
                <MenuItem value="actif">Actif</MenuItem>
                <MenuItem value="conge">En congé</MenuItem>
                <MenuItem value="mission">En mission</MenuItem>
                <MenuItem value="inactif">Inactif</MenuItem>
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
