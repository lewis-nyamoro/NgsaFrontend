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
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Receipt,
  CreditCard,
  ArrowForward,
  MoreVert,
  Add,
  Download,
  FilterList,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

// Données de démonstration
const revenueData = [
  { mois: 'Jan', recettes: 12.5, depenses: 8.2 },
  { mois: 'Fév', recettes: 10.8, depenses: 7.5 },
  { mois: 'Mar', recettes: 15.2, depenses: 9.8 },
  { mois: 'Avr', recettes: 14.1, depenses: 10.2 },
  { mois: 'Mai', recettes: 18.5, depenses: 11.5 },
  { mois: 'Juin', recettes: 16.8, depenses: 10.8 },
];

const cashFlowData = [
  { jour: '01', entrees: 2.5, sorties: 1.8 },
  { jour: '05', entrees: 3.2, sorties: 2.1 },
  { jour: '10', entrees: 1.8, sorties: 2.5 },
  { jour: '15', entrees: 4.1, sorties: 1.9 },
  { jour: '20', entrees: 2.9, sorties: 2.3 },
  { jour: '25', entrees: 3.5, sorties: 2.8 },
  { jour: '30', entrees: 2.2, sorties: 1.5 },
];

const expenseCategories = [
  { name: 'Salaires', value: 45, color: '#3385F0' },
  { name: 'Fournisseurs', value: 25, color: '#099F69' },
  { name: 'Loyers', value: 15, color: '#F68D2A' },
  { name: 'Autres', value: 15, color: '#77878F' },
];

const recentTransactions = [
  { id: 1, description: 'Paiement Client Acme', amount: 2500000, type: 'credit', date: '10 Déc', category: 'Ventes' },
  { id: 2, description: 'Facture Fournisseur XYZ', amount: -850000, type: 'debit', date: '09 Déc', category: 'Achats' },
  { id: 3, description: 'Salaires Décembre', amount: -4500000, type: 'debit', date: '08 Déc', category: 'RH' },
  { id: 4, description: 'Vente Produit A', amount: 1200000, type: 'credit', date: '07 Déc', category: 'Ventes' },
  { id: 5, description: 'Loyer Bureau', amount: -750000, type: 'debit', date: '05 Déc', category: 'Charges' },
];

const formatCurrency = (value: number) => {
  const absValue = Math.abs(value);
  if (absValue >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (absValue >= 1000) {
    return `${(value / 1000).toFixed(0)}K`;
  }
  return value.toString();
};

export default function FinancesPage() {
  const [activeTab, setActiveTab] = useState(0);

  const kpiData = [
    {
      title: 'Solde Total',
      value: '45.2M FCFA',
      change: 8.5,
      icon: <AccountBalance />,
      color: '#3385F0',
      bgColor: '#EAF3FD',
    },
    {
      title: 'Recettes du Mois',
      value: '16.8M FCFA',
      change: 12.3,
      icon: <TrendingUp />,
      color: '#099F69',
      bgColor: '#E6F5F0',
    },
    {
      title: 'Dépenses du Mois',
      value: '10.8M FCFA',
      change: -5.2,
      icon: <Receipt />,
      color: '#F68D2A',
      bgColor: '#FEEFE1',
    },
    {
      title: 'Marge Nette',
      value: '6.0M FCFA',
      change: 15.8,
      icon: <CreditCard />,
      color: '#A641FA',
      bgColor: '#F2E4FE',
    },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Tableau de Bord Financier
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Vue d'ensemble de la situation financière
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<Download />} size="small">
            Exporter
          </Button>
          <Button variant="contained" startIcon={<Add />} size="small">
            Nouvelle transaction
          </Button>
        </Box>
      </Box>

      {/* KPIs */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 3,
        }}
      >
        {kpiData.map((kpi, index) => (
          <Paper
            key={index}
            sx={{
              p: 3,
              transition: 'all 0.2s',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              },
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Avatar sx={{ bgcolor: kpi.bgColor, color: kpi.color, borderRadius: 2 }}>
                {kpi.icon}
              </Avatar>
              <Chip
                size="small"
                icon={kpi.change > 0 ? <TrendingUp sx={{ fontSize: 14 }} /> : <TrendingDown sx={{ fontSize: 14 }} />}
                label={`${kpi.change > 0 ? '+' : ''}${kpi.change}%`}
                sx={{
                  bgcolor: kpi.change > 0 ? 'success.light' : 'error.light',
                  color: kpi.change > 0 ? 'success.dark' : 'error.dark',
                  fontWeight: 600,
                  '& .MuiChip-icon': { color: 'inherit' },
                }}
              />
            </Box>
            <Typography variant="h4" fontWeight={600} sx={{ mb: 0.5 }}>
              {kpi.value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {kpi.title}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Graphiques principaux */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
          gap: 3,
          mb: 3,
        }}
      >
        {/* Évolution Recettes/Dépenses */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
              <Typography variant="h6" fontWeight={600}>
                Évolution Financière
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Recettes vs Dépenses (en millions FCFA)
              </Typography>
            </Box>
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ minHeight: 36 }}>
              <Tab label="6 mois" sx={{ minHeight: 36, py: 0 }} />
              <Tab label="1 an" sx={{ minHeight: 36, py: 0 }} />
            </Tabs>
          </Box>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRecettes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#099F69" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#099F69" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorDepenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D02241" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#D02241" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBF2F5" />
              <XAxis dataKey="mois" stroke="#77878F" fontSize={12} />
              <YAxis stroke="#77878F" fontSize={12} tickFormatter={(v) => `${v}M`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #DBE6EB',
                  borderRadius: 8,
                }}
                formatter={(value: number) => [`${value}M FCFA`, '']}
              />
              <Legend />
              <Area type="monotone" dataKey="recettes" stroke="#099F69" fill="url(#colorRecettes)" strokeWidth={2} name="Recettes" />
              <Area type="monotone" dataKey="depenses" stroke="#D02241" fill="url(#colorDepenses)" strokeWidth={2} name="Dépenses" />
            </AreaChart>
          </ResponsiveContainer>
        </Paper>

        {/* Répartition des dépenses */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Répartition des Dépenses
          </Typography>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={expenseCategories}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {expenseCategories.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <Stack spacing={1}>
            {expenseCategories.map((item) => (
              <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                  <Typography variant="body2">{item.name}</Typography>
                </Box>
                <Typography variant="body2" fontWeight={600}>{item.value}%</Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Box>

      {/* Flux de trésorerie et Transactions */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 3,
        }}
      >
        {/* Flux de trésorerie */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Flux de Trésorerie
            </Typography>
            <Button size="small" endIcon={<ArrowForward />}>
              Détails
            </Button>
          </Box>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBF2F5" />
              <XAxis dataKey="jour" stroke="#77878F" fontSize={11} />
              <YAxis stroke="#77878F" fontSize={11} tickFormatter={(v) => `${v}M`} />
              <Tooltip formatter={(value: number) => [`${value}M FCFA`, '']} />
              <Legend />
              <Bar dataKey="entrees" fill="#099F69" radius={[4, 4, 0, 0]} name="Entrées" />
              <Bar dataKey="sorties" fill="#D02241" radius={[4, 4, 0, 0]} name="Sorties" />
            </BarChart>
          </ResponsiveContainer>
        </Paper>

        {/* Transactions récentes */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={600}>
              Transactions Récentes
            </Typography>
            <Button size="small" endIcon={<ArrowForward />}>
              Voir tout
            </Button>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell>Catégorie</TableCell>
                  <TableCell align="right">Montant</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentTransactions.map((tx) => (
                  <TableRow key={tx.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {tx.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {tx.date}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={tx.category} size="small" sx={{ height: 20, fontSize: '0.65rem' }} />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{ color: tx.amount > 0 ? 'success.main' : 'error.main' }}
                      >
                        {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)} FCFA
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Box>
  );
}
