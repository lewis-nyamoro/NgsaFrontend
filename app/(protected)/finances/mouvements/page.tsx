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
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import {
  Search,
  FilterList,
  Add,
  MoreVert,
  TrendingUp,
  TrendingDown,
  SwapHoriz,
  Download,
  ArrowUpward,
  ArrowDownward,
  Receipt,
} from '@mui/icons-material';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Types
interface Mouvement {
  id: number;
  reference: string;
  description: string;
  type: 'entree' | 'sortie' | 'transfert';
  montant: number;
  caisse: string;
  categorie: string;
  date: string;
  auteur: string;
  statut: 'valide' | 'en_attente' | 'rejete';
}

// Données de démonstration
const mouvementsData: Mouvement[] = [
  { id: 1, reference: 'MV-2024-0456', description: 'Paiement client Acme Corp', type: 'entree', montant: 2500000, caisse: 'Principale', categorie: 'Ventes', date: '10 Déc 2024', auteur: 'Marie L.', statut: 'valide' },
  { id: 2, reference: 'MV-2024-0455', description: 'Achat fournitures bureau', type: 'sortie', montant: 150000, caisse: 'Petite Dépense', categorie: 'Achats', date: '10 Déc 2024', auteur: 'Jean D.', statut: 'valide' },
  { id: 3, reference: 'MV-2024-0454', description: 'Transfert vers caisse projet', type: 'transfert', montant: 5000000, caisse: 'Principale → Projet', categorie: 'Transfert', date: '09 Déc 2024', auteur: 'Sophie M.', statut: 'valide' },
  { id: 4, reference: 'MV-2024-0453', description: 'Facture fournisseur XYZ', type: 'sortie', montant: 850000, caisse: 'Principale', categorie: 'Fournisseurs', date: '09 Déc 2024', auteur: 'Paul R.', statut: 'en_attente' },
  { id: 5, reference: 'MV-2024-0452', description: 'Remboursement frais mission', type: 'sortie', montant: 75000, caisse: 'Petite Dépense', categorie: 'Frais', date: '08 Déc 2024', auteur: 'Claire B.', statut: 'valide' },
  { id: 6, reference: 'MV-2024-0451', description: 'Vente produit B', type: 'entree', montant: 1200000, caisse: 'Principale', categorie: 'Ventes', date: '08 Déc 2024', auteur: 'Marie L.', statut: 'valide' },
];

const evolutionData = [
  { jour: '01', entrees: 2.5, sorties: 1.8 },
  { jour: '05', entrees: 3.8, sorties: 2.2 },
  { jour: '10', entrees: 1.5, sorties: 3.1 },
  { jour: '15', entrees: 4.2, sorties: 1.9 },
  { jour: '20', entrees: 2.9, sorties: 2.5 },
  { jour: '25', entrees: 3.5, sorties: 2.8 },
  { jour: '30', entrees: 2.2, sorties: 1.5 },
];

const formatCurrency = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return value.toString();
};

export default function MouvementsPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [periode, setPeriode] = useState('mois');

  const totalEntrees = mouvementsData.filter(m => m.type === 'entree').reduce((acc, m) => acc + m.montant, 0);
  const totalSorties = mouvementsData.filter(m => m.type === 'sortie').reduce((acc, m) => acc + m.montant, 0);
  const soldeNet = totalEntrees - totalSorties;

  const getTypeIcon = (type: Mouvement['type']) => {
    switch (type) {
      case 'entree': return <ArrowDownward sx={{ fontSize: 16 }} />;
      case 'sortie': return <ArrowUpward sx={{ fontSize: 16 }} />;
      case 'transfert': return <SwapHoriz sx={{ fontSize: 16 }} />;
    }
  };

  const getTypeStyle = (type: Mouvement['type']) => {
    switch (type) {
      case 'entree': return { bg: '#E6F5F0', color: '#099F69' };
      case 'sortie': return { bg: '#F9E2E6', color: '#D02241' };
      case 'transfert': return { bg: '#EAF3FD', color: '#3385F0' };
    }
  };

  const getStatutChip = (statut: Mouvement['statut']) => {
    const config = {
      valide: { label: 'Validé', color: '#099F69', bg: '#E6F5F0' },
      en_attente: { label: 'En attente', color: '#F68D2A', bg: '#FEEFE1' },
      rejete: { label: 'Rejeté', color: '#D02241', bg: '#F9E2E6' },
    };
    const { label, color, bg } = config[statut];
    return <Chip label={label} size="small" sx={{ bgcolor: bg, color, fontWeight: 500, fontSize: '0.7rem', height: 22 }} />;
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Mouvements de Trésorerie
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Suivi des entrées et sorties de fonds
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<Download />} size="small">
            Exporter
          </Button>
          <Button variant="contained" startIcon={<Add />} size="small">
            Nouveau mouvement
          </Button>
        </Box>
      </Box>

      {/* Stats */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 3,
          mb: 3,
        }}
      >
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: '#E6F5F0', color: '#099F69', width: 48, height: 48 }}>
              <TrendingUp />
            </Avatar>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Total Entrées
              </Typography>
              <Typography variant="h5" fontWeight={600} sx={{ color: '#099F69' }}>
                +{formatCurrency(totalEntrees)} FCFA
              </Typography>
            </Box>
          </Box>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: '#F9E2E6', color: '#D02241', width: 48, height: 48 }}>
              <TrendingDown />
            </Avatar>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Total Sorties
              </Typography>
              <Typography variant="h5" fontWeight={600} sx={{ color: '#D02241' }}>
                -{formatCurrency(totalSorties)} FCFA
              </Typography>
            </Box>
          </Box>
        </Paper>

        <Paper
          sx={{
            p: 3,
            background: soldeNet >= 0
              ? 'linear-gradient(135deg, #099F69 0%, #067a50 100%)'
              : 'linear-gradient(135deg, #D02241 0%, #a01a33 100%)',
            color: 'white',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 48, height: 48 }}>
              <Receipt />
            </Avatar>
            <Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Solde Net
              </Typography>
              <Typography variant="h5" fontWeight={600}>
                {soldeNet >= 0 ? '+' : ''}{formatCurrency(soldeNet)} FCFA
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* Graphique */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" fontWeight={600}>
            Évolution du mois
          </Typography>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select value={periode} onChange={(e) => setPeriode(e.target.value)}>
              <MenuItem value="semaine">Cette semaine</MenuItem>
              <MenuItem value="mois">Ce mois</MenuItem>
              <MenuItem value="trimestre">Ce trimestre</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={evolutionData}>
            <defs>
              <linearGradient id="colorEntrees" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#099F69" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#099F69" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorSorties" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D02241" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#D02241" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#EBF2F5" />
            <XAxis dataKey="jour" stroke="#77878F" fontSize={11} />
            <YAxis stroke="#77878F" fontSize={11} tickFormatter={(v) => `${v}M`} />
            <Tooltip formatter={(value: number) => [`${value}M FCFA`, '']} />
            <Legend />
            <Area type="monotone" dataKey="entrees" stroke="#099F69" fill="url(#colorEntrees)" strokeWidth={2} name="Entrées" />
            <Area type="monotone" dataKey="sorties" stroke="#D02241" fill="url(#colorSorties)" strokeWidth={2} name="Sorties" />
          </AreaChart>
        </ResponsiveContainer>
      </Paper>

      {/* Liste des mouvements */}
      <Paper sx={{ overflow: 'hidden' }}>
        {/* Toolbar */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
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
                sx={{ width: 250 }}
              />
              <Button variant="outlined" startIcon={<FilterList />} size="small">
                Filtrer
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Tabs */}
        <Box sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
            <Tab label="Tous" />
            <Tab label="Entrées" />
            <Tab label="Sorties" />
            <Tab label="Transferts" />
            <Tab label="En attente" />
          </Tabs>
        </Box>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Référence</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Montant</TableCell>
                <TableCell>Caisse</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mouvementsData.map((mouvement) => {
                const typeStyle = getTypeStyle(mouvement.type);
                return (
                  <TableRow key={mouvement.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {mouvement.reference}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {mouvement.description}
                        </Typography>
                        <Chip label={mouvement.categorie} size="small" sx={{ height: 18, fontSize: '0.6rem', mt: 0.5 }} />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getTypeIcon(mouvement.type)}
                        label={mouvement.type === 'entree' ? 'Entrée' : mouvement.type === 'sortie' ? 'Sortie' : 'Transfert'}
                        size="small"
                        sx={{
                          bgcolor: typeStyle.bg,
                          color: typeStyle.color,
                          fontWeight: 500,
                          '& .MuiChip-icon': { color: 'inherit' },
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{ color: mouvement.type === 'entree' ? '#099F69' : mouvement.type === 'sortie' ? '#D02241' : '#3385F0' }}
                      >
                        {mouvement.type === 'entree' ? '+' : mouvement.type === 'sortie' ? '-' : ''}{formatCurrency(mouvement.montant)} FCFA
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {mouvement.caisse}
                      </Typography>
                    </TableCell>
                    <TableCell>{getStatutChip(mouvement.statut)}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {mouvement.date}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          par {mouvement.auteur}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small">
                        <MoreVert fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
