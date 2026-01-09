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
  Stack,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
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
  InputAdornment,
} from '@mui/material';
import {
  AccountBalance,
  TrendingUp,
  TrendingDown,
  Add,
  MoreVert,
  ArrowForward,
  Visibility,
  Edit,
  Lock,
  LockOpen,
  Close,
  Delete,
  History,
  Person,
  CalendarToday,
  AttachMoney,
  SwapHoriz,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// Types
interface Caisse {
  id: number;
  nom: string;
  type: 'principale' | 'secondaire' | 'projet';
  solde: number;
  plafond: number;
  responsable: string;
  statut: 'active' | 'bloquee';
  dernierMouvement: string;
}

// Données de démonstration
const caissesData: Caisse[] = [
  { id: 1, nom: 'Caisse Principale', type: 'principale', solde: 25500000, plafond: 50000000, responsable: 'Marie L.', statut: 'active', dernierMouvement: '10 Déc 2024' },
  { id: 2, nom: 'Caisse Petite Dépense', type: 'secondaire', solde: 850000, plafond: 2000000, responsable: 'Jean D.', statut: 'active', dernierMouvement: '10 Déc 2024' },
  { id: 3, nom: 'Caisse Projet Alpha', type: 'projet', solde: 12000000, plafond: 15000000, responsable: 'Sophie M.', statut: 'active', dernierMouvement: '09 Déc 2024' },
  { id: 4, nom: 'Caisse Événements', type: 'secondaire', solde: 0, plafond: 5000000, responsable: 'Paul R.', statut: 'bloquee', dernierMouvement: '01 Déc 2024' },
  { id: 5, nom: 'Caisse Urgences', type: 'secondaire', solde: 3500000, plafond: 10000000, responsable: 'Claire B.', statut: 'active', dernierMouvement: '08 Déc 2024' },
];

const repartitionData = [
  { name: 'Principale', value: 25.5, color: '#3385F0' },
  { name: 'Projets', value: 12, color: '#099F69' },
  { name: 'Petites dépenses', value: 0.85, color: '#F68D2A' },
  { name: 'Urgences', value: 3.5, color: '#A641FA' },
];

const evolutionData = [
  { mois: 'Juil', solde: 35 },
  { mois: 'Août', solde: 38 },
  { mois: 'Sept', solde: 32 },
  { mois: 'Oct', solde: 40 },
  { mois: 'Nov', solde: 45 },
  { mois: 'Déc', solde: 41.85 },
];

const formatCurrency = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return value.toString();
};

export default function CaissesPage() {
  const [caisses, setCaisses] = useState(caissesData);
  const totalSolde = caisses.reduce((acc, c) => acc + c.solde, 0);
  const totalPlafond = caisses.reduce((acc, c) => acc + c.plafond, 0);
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCaisse, setSelectedCaisse] = useState<Caisse | null>(null);
  
  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuCaisse, setMenuCaisse] = useState<Caisse | null>(null);
  
  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });
  
  // Form state
  const [newCaisse, setNewCaisse] = useState({ nom: '', type: 'secondaire' as Caisse['type'], plafond: '', responsable: '' });
  const [transferData, setTransferData] = useState({ source: '', destination: '', montant: '' });

  // Handlers
  const handleViewCaisse = (caisse: Caisse) => {
    setSelectedCaisse(caisse);
    setViewModalOpen(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, caisse: Caisse) => {
    setAnchorEl(event.currentTarget);
    setMenuCaisse(caisse);
  };

  const handleCreateCaisse = () => {
    if (newCaisse.nom && newCaisse.plafond) {
      const nouvelle: Caisse = {
        id: caisses.length + 1,
        nom: newCaisse.nom,
        type: newCaisse.type,
        solde: 0,
        plafond: parseInt(newCaisse.plafond),
        responsable: newCaisse.responsable || 'Non assigné',
        statut: 'active',
        dernierMouvement: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
      };
      setCaisses([...caisses, nouvelle]);
      setCreateModalOpen(false);
      setNewCaisse({ nom: '', type: 'secondaire', plafond: '', responsable: '' });
      setSnackbar({ open: true, message: 'Caisse créée avec succès', severity: 'success' });
    }
  };

  const handleToggleStatus = (caisse: Caisse) => {
    setCaisses(caisses.map(c => c.id === caisse.id ? { ...c, statut: c.statut === 'active' ? 'bloquee' as const : 'active' as const } : c));
    setSnackbar({ open: true, message: `Caisse ${caisse.statut === 'active' ? 'bloquée' : 'activée'}`, severity: 'info' });
    setAnchorEl(null);
  };

  const handleDelete = () => {
    if (menuCaisse) {
      setCaisses(caisses.filter(c => c.id !== menuCaisse.id));
      setDeleteModalOpen(false);
      setSnackbar({ open: true, message: 'Caisse supprimée', severity: 'info' });
    }
  };

  const handleTransfer = () => {
    if (transferData.source && transferData.destination && transferData.montant) {
      const montant = parseInt(transferData.montant);
      setCaisses(caisses.map(c => {
        if (c.nom === transferData.source) return { ...c, solde: c.solde - montant };
        if (c.nom === transferData.destination) return { ...c, solde: c.solde + montant };
        return c;
      }));
      setTransferModalOpen(false);
      setTransferData({ source: '', destination: '', montant: '' });
      setSnackbar({ open: true, message: 'Transfert effectué', severity: 'success' });
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Gestion des Caisses
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Suivi des soldes et mouvements par caisse
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<SwapHoriz />} size="small" onClick={() => setTransferModalOpen(true)}>
            Transfert
          </Button>
          <Button variant="contained" startIcon={<Add />} size="small" onClick={() => setCreateModalOpen(true)}>
            Nouvelle caisse
          </Button>
        </Box>
      </Box>

      {/* Stats globales */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 3,
          mb: 3,
        }}
      >
        <Paper
          sx={{
            p: 3,
            background: 'linear-gradient(135deg, #3385F0 0%, #1a5dc9 100%)',
            color: 'white',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                Solde Total
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {formatCurrency(totalSolde)} FCFA
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                <TrendingUp sx={{ fontSize: 16 }} />
                <Typography variant="body2">+8.5% ce mois</Typography>
              </Box>
            </Box>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 48, height: 48 }}>
              <AccountBalance />
            </Avatar>
          </Box>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Capacité utilisée
          </Typography>
          <Typography variant="h4" fontWeight={600}>
            {((totalSolde / totalPlafond) * 100).toFixed(1)}%
          </Typography>
          <LinearProgress
            variant="determinate"
            value={(totalSolde / totalPlafond) * 100}
            sx={{ mt: 2, height: 8, borderRadius: 4, bgcolor: 'grey.200' }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {formatCurrency(totalSolde)} / {formatCurrency(totalPlafond)} FCFA
          </Typography>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Caisses actives
          </Typography>
          <Typography variant="h4" fontWeight={600}>
            {caisses.filter(c => c.statut === 'active').length} / {caisses.length}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Chip label={`${caisses.filter(c => c.type === 'principale').length} Principale`} size="small" sx={{ bgcolor: '#EAF3FD', color: '#3385F0' }} />
            <Chip label={`${caisses.filter(c => c.type === 'secondaire').length} Secondaires`} size="small" sx={{ bgcolor: '#FEEFE1', color: '#F68D2A' }} />
            <Chip label={`${caisses.filter(c => c.type === 'projet').length} Projets`} size="small" sx={{ bgcolor: '#E6F5F0', color: '#099F69' }} />
          </Stack>
        </Paper>
      </Box>

      {/* Graphiques et Liste */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' },
          gap: 3,
        }}
      >
        {/* Liste des caisses */}
        <Paper sx={{ overflow: 'hidden' }}>
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" fontWeight={600}>
              Détail des Caisses
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Caisse</TableCell>
                  <TableCell>Solde</TableCell>
                  <TableCell>Utilisation</TableCell>
                  <TableCell>Responsable</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {caisses.map((caisse) => (
                  <TableRow key={caisse.id} hover onClick={() => handleViewCaisse(caisse)} sx={{ cursor: 'pointer' }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            bgcolor: caisse.type === 'principale' ? '#EAF3FD' : caisse.type === 'projet' ? '#E6F5F0' : '#FEEFE1',
                            color: caisse.type === 'principale' ? '#3385F0' : caisse.type === 'projet' ? '#099F69' : '#F68D2A',
                          }}
                        >
                          <AccountBalance sx={{ fontSize: 18 }} />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {caisse.nom}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {caisse.dernierMouvement}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {formatCurrency(caisse.solde)} FCFA
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ width: 100 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">
                            {((caisse.solde / caisse.plafond) * 100).toFixed(0)}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={(caisse.solde / caisse.plafond) * 100}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: 'grey.200',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: caisse.solde / caisse.plafond > 0.8 ? '#099F69' : caisse.solde / caisse.plafond > 0.3 ? '#F68D2A' : '#D02241',
                            },
                          }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {caisse.responsable}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={caisse.statut === 'active' ? <LockOpen sx={{ fontSize: 14 }} /> : <Lock sx={{ fontSize: 14 }} />}
                        label={caisse.statut === 'active' ? 'Active' : 'Bloquée'}
                        size="small"
                        sx={{
                          bgcolor: caisse.statut === 'active' ? '#E6F5F0' : '#F9E2E6',
                          color: caisse.statut === 'active' ? '#099F69' : '#D02241',
                          fontWeight: 500,
                          '& .MuiChip-icon': { color: 'inherit' },
                        }}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <IconButton size="small" onClick={() => handleViewCaisse(caisse)}>
                        <Visibility fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => { setSelectedCaisse(caisse); setEditModalOpen(true); }}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={(e) => handleMenuOpen(e, caisse)}>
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
          {/* Répartition */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Répartition
            </Typography>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={repartitionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {repartitionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [`${value}M FCFA`, '']} />
              </PieChart>
            </ResponsiveContainer>
            <Stack spacing={1}>
              {repartitionData.map((item) => (
                <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                    <Typography variant="body2">{item.name}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>{item.value}M</Typography>
                </Box>
              ))}
            </Stack>
          </Paper>

          {/* Évolution */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Évolution 6 mois
            </Typography>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={evolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBF2F5" />
                <XAxis dataKey="mois" fontSize={11} stroke="#77878F" />
                <YAxis fontSize={11} stroke="#77878F" tickFormatter={(v) => `${v}M`} />
                <Tooltip formatter={(value: number) => [`${value}M FCFA`, 'Solde']} />
                <Bar dataKey="solde" fill="#3385F0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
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
        <MenuItem onClick={() => { if (menuCaisse) handleViewCaisse(menuCaisse); setAnchorEl(null); }}>
          <ListItemIcon><Visibility fontSize="small" /></ListItemIcon>
          <ListItemText>Voir détails</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setSelectedCaisse(menuCaisse); setEditModalOpen(true); setAnchorEl(null); }}>
          <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
          <ListItemText>Modifier</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setTransferData({ ...transferData, source: menuCaisse?.nom || '' }); setTransferModalOpen(true); setAnchorEl(null); }}>
          <ListItemIcon><SwapHoriz fontSize="small" /></ListItemIcon>
          <ListItemText>Transfert</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => menuCaisse && handleToggleStatus(menuCaisse)}>
          <ListItemIcon>{menuCaisse?.statut === 'active' ? <Lock fontSize="small" /> : <LockOpen fontSize="small" />}</ListItemIcon>
          <ListItemText>{menuCaisse?.statut === 'active' ? 'Bloquer' : 'Activer'}</ListItemText>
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
          <Typography variant="h6" fontWeight={600}>{selectedCaisse?.nom}</Typography>
          <IconButton onClick={() => setViewModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedCaisse && (
            <Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#EAF3FD' }}>
                    <AttachMoney sx={{ color: '#3385F0' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Solde actuel</Typography>
                    <Typography variant="body2" fontWeight={600}>{formatCurrency(selectedCaisse.solde)} FCFA</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#FEEFE1' }}>
                    <TrendingUp sx={{ color: '#F68D2A' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Plafond</Typography>
                    <Typography variant="body2" fontWeight={500}>{formatCurrency(selectedCaisse.plafond)} FCFA</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#F2E4FE' }}>
                    <Person sx={{ color: '#A641FA' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Responsable</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedCaisse.responsable}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: '#E6F5F0' }}>
                    <CalendarToday sx={{ color: '#099F69' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Dernier mouvement</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedCaisse.dernierMouvement}</Typography>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Utilisation</Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">{((selectedCaisse.solde / selectedCaisse.plafond) * 100).toFixed(1)}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(selectedCaisse.solde / selectedCaisse.plafond) * 100}
                  sx={{ height: 10, borderRadius: 5, bgcolor: 'grey.200' }}
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Chip
                  label={selectedCaisse.type === 'principale' ? 'Principale' : selectedCaisse.type === 'projet' ? 'Projet' : 'Secondaire'}
                  size="small"
                  sx={{ bgcolor: selectedCaisse.type === 'principale' ? '#EAF3FD' : selectedCaisse.type === 'projet' ? '#E6F5F0' : '#FEEFE1', color: selectedCaisse.type === 'principale' ? '#3385F0' : selectedCaisse.type === 'projet' ? '#099F69' : '#F68D2A' }}
                />
                <Chip
                  icon={selectedCaisse.statut === 'active' ? <LockOpen sx={{ fontSize: 14 }} /> : <Lock sx={{ fontSize: 14 }} />}
                  label={selectedCaisse.statut === 'active' ? 'Active' : 'Bloquée'}
                  size="small"
                  sx={{ bgcolor: selectedCaisse.statut === 'active' ? '#E6F5F0' : '#F9E2E6', color: selectedCaisse.statut === 'active' ? '#099F69' : '#D02241', '& .MuiChip-icon': { color: 'inherit' } }}
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => { setViewModalOpen(false); setTransferData({ ...transferData, source: selectedCaisse?.nom || '' }); setTransferModalOpen(true); }}>
            Transfert
          </Button>
          <Button variant="contained" onClick={() => { setViewModalOpen(false); setEditModalOpen(true); }}>
            Modifier
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={createModalOpen} onClose={() => setCreateModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Nouvelle caisse</Typography>
          <IconButton onClick={() => setCreateModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Nom de la caisse"
              fullWidth
              value={newCaisse.nom}
              onChange={(e) => setNewCaisse({ ...newCaisse, nom: e.target.value })}
              required
            />
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={newCaisse.type}
                label="Type"
                onChange={(e) => setNewCaisse({ ...newCaisse, type: e.target.value as Caisse['type'] })}
              >
                <MenuItem value="principale">Principale</MenuItem>
                <MenuItem value="secondaire">Secondaire</MenuItem>
                <MenuItem value="projet">Projet</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Plafond"
              fullWidth
              type="number"
              value={newCaisse.plafond}
              onChange={(e) => setNewCaisse({ ...newCaisse, plafond: e.target.value })}
              InputProps={{ endAdornment: <InputAdornment position="end">FCFA</InputAdornment> }}
              required
            />
            <TextField
              label="Responsable"
              fullWidth
              value={newCaisse.responsable}
              onChange={(e) => setNewCaisse({ ...newCaisse, responsable: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCreateModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleCreateCaisse} disabled={!newCaisse.nom || !newCaisse.plafond}>
            Créer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Modifier la caisse</Typography>
          <IconButton onClick={() => setEditModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Nom de la caisse"
              fullWidth
              defaultValue={selectedCaisse?.nom}
            />
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select label="Type" defaultValue={selectedCaisse?.type}>
                <MenuItem value="principale">Principale</MenuItem>
                <MenuItem value="secondaire">Secondaire</MenuItem>
                <MenuItem value="projet">Projet</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Plafond"
              fullWidth
              type="number"
              defaultValue={selectedCaisse?.plafond}
              InputProps={{ endAdornment: <InputAdornment position="end">FCFA</InputAdornment> }}
            />
            <TextField
              label="Responsable"
              fullWidth
              defaultValue={selectedCaisse?.responsable}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditModalOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={() => { setEditModalOpen(false); setSnackbar({ open: true, message: 'Caisse modifiée', severity: 'success' }); }}>
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Transfer Modal */}
      <Dialog open={transferModalOpen} onClose={() => setTransferModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>Transfert entre caisses</Typography>
          <IconButton onClick={() => setTransferModalOpen(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Caisse source</InputLabel>
              <Select
                value={transferData.source}
                label="Caisse source"
                onChange={(e) => setTransferData({ ...transferData, source: e.target.value })}
              >
                {caisses.filter(c => c.statut === 'active').map((c) => (
                  <MenuItem key={c.id} value={c.nom}>{c.nom} ({formatCurrency(c.solde)} FCFA)</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Caisse destination</InputLabel>
              <Select
                value={transferData.destination}
                label="Caisse destination"
                onChange={(e) => setTransferData({ ...transferData, destination: e.target.value })}
              >
                {caisses.filter(c => c.statut === 'active' && c.nom !== transferData.source).map((c) => (
                  <MenuItem key={c.id} value={c.nom}>{c.nom}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Montant"
              fullWidth
              type="number"
              value={transferData.montant}
              onChange={(e) => setTransferData({ ...transferData, montant: e.target.value })}
              InputProps={{ endAdornment: <InputAdornment position="end">FCFA</InputAdornment> }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setTransferModalOpen(false)}>Annuler</Button>
          <Button variant="contained" startIcon={<SwapHoriz />} onClick={handleTransfer} disabled={!transferData.source || !transferData.destination || !transferData.montant}>
            Transférer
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
            Êtes-vous sûr de vouloir supprimer la caisse <strong>{menuCaisse?.nom}</strong> ?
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
