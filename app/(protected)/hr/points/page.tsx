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
  LinearProgress,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import {
  Search,
  FilterList,
  Add,
  MoreVert,
  EmojiEvents,
  Star,
  TrendingUp,
  CardGiftcard,
  Download,
  Visibility,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend } from 'recharts';

// Types
interface EmployeePoints {
  id: number;
  nom: string;
  departement: string;
  pointsAcquis: number;
  objectif: number;
  primeEstimee: number;
  rang: number;
  evolution: number;
}

// Données de démonstration
const employeesPointsData: EmployeePoints[] = [
  { id: 1, nom: 'Marie Kouassi', departement: 'Finance', pointsAcquis: 2450, objectif: 3000, primeEstimee: 450000, rang: 1, evolution: 15 },
  { id: 2, nom: 'Jean Diallo', departement: 'IT', pointsAcquis: 2280, objectif: 3000, primeEstimee: 380000, rang: 2, evolution: 8 },
  { id: 3, nom: 'Sophie Mensah', departement: 'RH', pointsAcquis: 2150, objectif: 3000, primeEstimee: 350000, rang: 3, evolution: 12 },
  { id: 4, nom: 'Paul Bamba', departement: 'IT', pointsAcquis: 1980, objectif: 3000, primeEstimee: 290000, rang: 4, evolution: -3 },
  { id: 5, nom: 'Claire Traoré', departement: 'Ventes', pointsAcquis: 1850, objectif: 3000, primeEstimee: 250000, rang: 5, evolution: 20 },
  { id: 6, nom: 'Marc Koné', departement: 'Finance', pointsAcquis: 1720, objectif: 3000, primeEstimee: 220000, rang: 6, evolution: 5 },
];

const evolutionData = [
  { mois: 'Jan', points: 180 },
  { mois: 'Fév', points: 220 },
  { mois: 'Mar', points: 195 },
  { mois: 'Avr', points: 280 },
  { mois: 'Mai', points: 310 },
  { mois: 'Juin', points: 250 },
  { mois: 'Juil', points: 290 },
  { mois: 'Août', points: 185 },
  { mois: 'Sept', points: 320 },
  { mois: 'Oct', points: 280 },
  { mois: 'Nov', points: 350 },
  { mois: 'Déc', points: 290 },
];

const departementRanking = [
  { dept: 'IT', points: 4260, color: '#3385F0' },
  { dept: 'Finance', points: 4170, color: '#099F69' },
  { dept: 'Ventes', points: 3850, color: '#F68D2A' },
  { dept: 'RH', points: 2150, color: '#A641FA' },
];

const formatCurrency = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return value.toString();
};

export default function PointsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [periode, setPeriode] = useState('2024');

  const totalPoints = employeesPointsData.reduce((acc, e) => acc + e.pointsAcquis, 0);
  const totalPrimes = employeesPointsData.reduce((acc, e) => acc + e.primeEstimee, 0);

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Points & Primes
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Suivi des performances et calcul des primes annuelles
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select value={periode} onChange={(e) => setPeriode(e.target.value)}>
              <MenuItem value="2024">2024</MenuItem>
              <MenuItem value="2023">2023</MenuItem>
              <MenuItem value="2022">2022</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outlined" startIcon={<Download />} size="small">
            Exporter
          </Button>
          <Button variant="contained" startIcon={<Add />} size="small">
            Attribuer points
          </Button>
        </Box>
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
        {[
          { label: 'Total Points', value: formatCurrency(totalPoints), icon: <Star />, color: '#F68D2A', bgColor: '#FEEFE1' },
          { label: 'Primes estimées', value: `${formatCurrency(totalPrimes)} FCFA`, icon: <CardGiftcard />, color: '#099F69', bgColor: '#E6F5F0' },
          { label: 'Employés éligibles', value: employeesPointsData.length, icon: <EmojiEvents />, color: '#3385F0', bgColor: '#EAF3FD' },
          { label: 'Progression moyenne', value: '+12%', icon: <TrendingUp />, color: '#A641FA', bgColor: '#F2E4FE' },
        ].map((stat) => (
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
          gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' },
          gap: 3,
        }}
      >
        {/* Tableau et graphique */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Évolution mensuelle */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Évolution des points {periode}
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={evolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBF2F5" />
                <XAxis dataKey="mois" fontSize={11} stroke="#77878F" />
                <YAxis fontSize={11} stroke="#77878F" />
                <Tooltip />
                <Line type="monotone" dataKey="points" stroke="#3385F0" strokeWidth={2} dot={{ fill: '#3385F0', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>

          {/* Classement employés */}
          <Paper sx={{ overflow: 'hidden' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight={600}>
                  Classement des employés
                </Typography>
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
              </Box>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rang</TableCell>
                    <TableCell>Employé</TableCell>
                    <TableCell>Points</TableCell>
                    <TableCell>Progression</TableCell>
                    <TableCell>Prime estimée</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {employeesPointsData.map((employee) => (
                    <TableRow key={employee.id} hover>
                      <TableCell>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: employee.rang <= 3 ? '#F68D2A' : 'grey.200',
                            color: employee.rang <= 3 ? 'white' : 'text.secondary',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                          }}
                        >
                          {employee.rang}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                            {employee.nom.split(' ').map(n => n[0]).join('')}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {employee.nom}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {employee.departement}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ width: 120 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="body2" fontWeight={600}>
                              {employee.pointsAcquis}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              / {employee.objectif}
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={(employee.pointsAcquis / employee.objectif) * 100}
                            sx={{
                              height: 6,
                              borderRadius: 3,
                              bgcolor: 'grey.200',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: employee.pointsAcquis / employee.objectif >= 0.8 ? '#099F69' : '#F68D2A',
                              },
                            }}
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={<TrendingUp sx={{ fontSize: 14 }} />}
                          label={`${employee.evolution > 0 ? '+' : ''}${employee.evolution}%`}
                          size="small"
                          sx={{
                            bgcolor: employee.evolution >= 0 ? '#E6F5F0' : '#F9E2E6',
                            color: employee.evolution >= 0 ? '#099F69' : '#D02241',
                            fontWeight: 500,
                            '& .MuiChip-icon': { color: 'inherit' },
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} sx={{ color: '#099F69' }}>
                          {formatCurrency(employee.primeEstimee)} FCFA
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small">
                          <Visibility fontSize="small" />
                        </IconButton>
                        <IconButton size="small">
                          <MoreVert fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>

        {/* Sidebar */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Classement par département */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Par Département
            </Typography>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={departementRanking} layout="vertical">
                <XAxis type="number" fontSize={11} stroke="#77878F" />
                <YAxis dataKey="dept" type="category" fontSize={11} stroke="#77878F" width={60} />
                <Tooltip />
                <Bar dataKey="points" radius={[0, 4, 4, 0]}>
                  {departementRanking.map((entry, index) => (
                    <Bar key={index} dataKey="points" fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {departementRanking.map((item, index) => (
                <Box key={item.dept} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                    <Typography variant="body2">{item.dept}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(item.points)} pts</Typography>
                </Box>
              ))}
            </Stack>
          </Paper>

          {/* Top performers */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Top Performers
            </Typography>
            <Stack spacing={2}>
              {employeesPointsData.slice(0, 3).map((employee, index) => (
                <Box key={employee.id} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32',
                      color: 'white',
                    }}
                  >
                    <EmojiEvents sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {employee.nom}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {employee.pointsAcquis} points
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600} sx={{ color: '#099F69' }}>
                    {formatCurrency(employee.primeEstimee)}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
